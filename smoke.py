import json
import urllib.request
import urllib.error

BASE='http://127.0.0.1:8080/posts'

def req(method,url,data=None):
    b = None
    if data is not None:
        b = json.dumps(data).encode('utf-8')
    req = urllib.request.Request(url, data=b, headers={'Content-Type':'application/json'}, method=method)
    try:
        with urllib.request.urlopen(req) as r:
            body = r.read().decode('utf-8')
            print(f"{method} {url} -> {r.status} {r.reason}")
            if body:
                try:
                    print(json.dumps(json.loads(body), indent=2))
                    return json.loads(body)
                except Exception:
                    print(body)
                    return None
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        print(f"{method} {url} -> HTTP {e.code} {e.reason}")
        if body:
            try:
                print(json.dumps(json.loads(body), indent=2))
            except Exception:
                print(body)
        return None


# Create
created = req('POST', BASE, {'title':'Smoke Test','content':'Smoke content','user_id':1})
if not created:
    print('Create failed')
    raise SystemExit(1)
# find id
post_id = None
if isinstance(created, dict):
    if 'post' in created and isinstance(created['post'], dict) and 'id' in created['post']:
        post_id = created['post']['id']
    elif 'id' in created:
        post_id = created['id']
if post_id is None:
    allp = req('GET', BASE)
    if isinstance(allp, list) and allp:
        post_id = allp[-1].get('id')

if not post_id:
    print('Could not determine id')
    raise SystemExit(1)

# Update
req('PUT', f"{BASE}/{post_id}", {'title':'Updated Smoke','content':'Updated content','user_id':1})
# Delete
req('DELETE', f"{BASE}/{post_id}")
# Final list
req('GET', BASE)
