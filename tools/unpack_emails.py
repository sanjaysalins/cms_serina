# Unpacks the client's .eml and .zip files.
# Run:  python -I -X utf8 tools/unpack_emails.py brief/<year>/v<N>/from_client brief/<year>/v<N>/work/extracted
import sys,os,email,glob,re,hashlib,zipfile,io
from email import policy
src,out=sys.argv[1],sys.argv[2]
os.makedirs(out,exist_ok=True)
seen={}
def save(name,data,tag):
    h=hashlib.md5(data).hexdigest()
    name=re.sub(r'[^\w. ()-]+','_',os.path.basename(name or 'part'))[-90:]
    if h in seen: print('   att (dup of %s): %s'%(seen[h],name));return
    fn=tag+'__'+name
    open(os.path.join(out,fn),'wb').write(data); seen[h]=fn
    print('   att: %s  %d bytes'%(fn,len(data)))
def walk(msg,tag,depth=0):
    print('  '*depth+'FROM:',msg['from'],'| DATE:',msg['date'],'| SUBJ:',msg['subject'])
    body=msg.get_body(preferencelist=('plain','html'))
    if body:
        t=body.get_content()
        if body.get_content_type()=='text/html': t=re.sub(r'<[^>]+>',' ',t)
        print(re.sub(r'\n\s*\n+','\n',t.replace('\r',''))[:6000])
    for p in msg.iter_attachments():
        if p.get_content_type()=='message/rfc822': walk(p.get_content(),tag,depth+1)
        else: save(p.get_filename(),p.get_payload(decode=True) or b'',tag)
for i,f in enumerate(sorted(glob.glob(os.path.join(src,'*.eml')))):
    print('\n=================',os.path.basename(f))
    walk(email.message_from_binary_file(open(f,'rb'),policy=policy.default),'e%d'%i)
print('\n===== ZIPS')
for z in sorted(glob.glob(os.path.join(src,'*.zip'))):
    print(os.path.basename(z))
    for n in zipfile.ZipFile(z).infolist(): 
        d=zipfile.ZipFile(z).read(n); print('   ',n.filename,len(d),'->',seen.get(hashlib.md5(d).hexdigest(),'NEW'))
