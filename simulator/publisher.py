"""Publish synthetic meter telemetry to energy/telemetry/<device>.

MQTT host is configurable with MQTT_HOST/MQTT_PORT. Defaults target the
Mosquitto Compose service name, so this works inside Docker networking.
"""
import json
import os
import random
import time
from datetime import datetime, timezone

import paho.mqtt.client as mqtt

HOST = os.getenv("MQTT_HOST", "mosquitto")
PORT = int(os.getenv("MQTT_PORT", "1883"))
METERS = ["meter-001", "meter-002", "meter-003", "meter-004", "meter-005"]

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.connect(HOST, PORT, keepalive=60)
client.loop_start()
try:
    while True:
        for meter in METERS:
            payload = {
                "deviceId": meter,
                "watts": round(random.uniform(450, 14500), 2),
                "voltage": round(random.uniform(215, 240), 1),
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "synthetic": True,
            }
            client.publish(f"energy/telemetry/{meter}", json.dumps(payload), qos=1)
        time.sleep(3)
except KeyboardInterrupt:
    print("Simulator stopped.")
finally:
    client.loop_stop()
    client.disconnect()
