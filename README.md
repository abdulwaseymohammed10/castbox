# Majlis

Room modes and a TV remote for iPhone, paired with the Majlis app on the TV. Open it from the QR code on the TV.

- Live control is encrypted on the phone with the TV's own key (AES-256-GCM) and travels over two public MQTT servers, so one can be down.
- Control Center and Share shortcuts send a plain link through ntfy.sh.
- Videos never pass through here; the TV streams them itself.

`lib/` holds MQTT.js 5.18.0 (MIT).
