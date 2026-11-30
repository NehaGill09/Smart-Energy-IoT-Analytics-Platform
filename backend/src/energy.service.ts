import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import mqtt, { MqttClient } from 'mqtt';
import { Schema, Model } from 'mongoose';
import mongoose from 'mongoose';

interface MeterReading { deviceId: string; watts: number; voltage?: number; timestamp: string; synthetic?: boolean; }
const schema = new Schema<MeterReading>({ deviceId: { type: String, index: true }, watts: Number, voltage: Number, timestamp: { type: String, index: true }, synthetic: Boolean }, { timestamps: true });
@Injectable()
export class EnergyService implements OnModuleInit, OnModuleDestroy {
  private redis: RedisClientType;
  private mqtt?: MqttClient;
  private model: Model<MeterReading>;
  constructor() {
    this.model = (mongoose.models.EnergyReading as Model<MeterReading>) || mongoose.model<MeterReading>('EnergyReading', schema);
    this.redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
    this.redis.on('error', err => console.error('Redis error:', err.message));
  }
  async onModuleInit() {
    try { await this.redis.connect(); } catch (e) { console.warn('Redis not connected yet:', e); }
    this.mqtt = mqtt.connect(process.env.MQTT_URL || 'mqtt://localhost:1883');
    this.mqtt.on('connect', () => this.mqtt?.subscribe('energy/telemetry/+'));
    this.mqtt.on('message', async (_topic, raw) => {
      try {
        const p = JSON.parse(raw.toString()) as MeterReading;
        if (!p.deviceId || !Number.isFinite(p.watts)) return;
        p.timestamp ||= new Date().toISOString();
        await this.model.create(p);
        if (this.redis.isReady) await this.redis.del('energy:summary');
      } catch (e) { console.error('Bad telemetry:', e); }
    });
    this.mqtt.on('error', e => console.error('MQTT error:', e.message));
  }
  async onModuleDestroy() {
    if (this.redis.isReady) await this.redis.quit();
    this.mqtt?.end();
  }
  private async latest() {
    return this.model.aggregate([{ $sort: { timestamp: -1 } }, { $group: { _id: '$deviceId', doc: { $first: '$$ROOT' } } }, { $replaceRoot: { newRoot: '$doc' } }]);
  }
  async summary() {
    if (this.redis.isReady) { const c = await this.redis.get('energy:summary'); if (c) return JSON.parse(c); }
    const latest = await this.latest();
    const kw = latest.reduce((s, d) => s + d.watts, 0) / 1000;
    const daily = kw * 24 * 0.62;
    const result = { energyTodayKwh: Math.round(daily), currentLoadKw: Number(kw.toFixed(2)), estimatedCostUsd: Number((daily * 0.15).toFixed(2)), carbonSavedKg: 186, deviceCount: latest.length, source: latest.length ? 'live MQTT synthetic telemetry' : 'waiting for simulator', lastUpdated: latest.reduce((m, d) => d.timestamp > m ? d.timestamp : m, '') };
    if (this.redis.isReady) await this.redis.setEx('energy:summary', 5, JSON.stringify(result));
    return result;
  }
  async devices() {
    const latest = await this.latest();
    const labels: Record<string, { name: string; area: string }> = { 'meter-001': { name: 'HVAC · Floor 2', area: 'North wing' }, 'meter-002': { name: 'Lighting · Lobby', area: 'Ground floor' }, 'meter-003': { name: 'Server room meter', area: 'Floor 1' }, 'meter-004': { name: 'Smart plug · Lab 04', area: 'Floor 3' }, 'meter-005': { name: 'Elevator bank', area: 'Core' } };
    return latest.map(d => ({ id: d.deviceId, name: labels[d.deviceId]?.name || d.deviceId, area: labels[d.deviceId]?.area || 'Unassigned', kw: Number((d.watts / 1000).toFixed(2)), voltage: d.voltage, timestamp: d.timestamp, status: d.watts > 10000 ? 'elevated' : 'normal' }));
  }
  async readings(limit?: string) { const n = Math.min(Math.max(Number(limit) || 60, 1), 250); return this.model.find().sort({ timestamp: -1 }).limit(n).lean(); }
}
