"""Publish synthetic meter telemetry to energy/telemetry/<device>."""
import json,random,time
from datetime import datetime,timezone
import paho.mqtt.client as mqtt
client=mqtt.Client(mqtt.CallbackAPIVersion.VERSION2); client.connect('localhost',1883,60); client.loop_start()
meters=['meter-001','meter-002','meter-003','meter-004','meter-005']
try:
 while True:
  for m in meters:
   payload={'deviceId':m,'watts':round(random.uniform(450,14500),2),'voltage':round(random.uniform(215,240),1),'timestamp':datetime.now(timezone.utc).isoformat(),'synthetic':True}
   client.publish(f'energy/telemetry/{m}',json.dumps(payload))
  time.sleep(3)
except KeyboardInterrupt: pass
finally: client.loop_stop();client.disconnect()
