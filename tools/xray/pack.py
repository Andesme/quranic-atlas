# Puts an .xray scene from X-ray Particle Studio into scenes/<id>-x.json.  Usage: python3 tools/xray/pack.py scene.xray baho
import sys,json,base64
b=open(sys.argv[1],'rb').read();assert b[:4]==b'XRAY'
json.dump({'xray':base64.b64encode(b).decode()},open(f'scenes/{sys.argv[2]}-x.json','w'))
