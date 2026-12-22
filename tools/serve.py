# Local test server with byte ranges (video needs them to seek; python -m http.server has none). python3 tools/serve.py [port]
import http.server,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def send_head(self):
        m=re.match(r'bytes=(\d+)-(\d*)$',self.headers.get('Range',''));p=self.translate_path(self.path)
        self.left=None
        if not m or not os.path.isfile(p): return super().send_head()
        n=os.path.getsize(p);a=int(m[1]);b=min(int(m[2] or n-1),n-1)
        if a>=n: self.send_error(416);return None
        f=open(p,'rb');f.seek(a);self.left=b-a+1
        self.send_response(206);self.send_header('Content-Type',self.guess_type(p));self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Range',f'bytes {a}-{b}/{n}');self.send_header('Content-Length',str(self.left));self.end_headers();return f
    def copyfile(self,src,out):
        try:
            if self.left is None: return super().copyfile(src,out)
            while self.left>0:
                d=src.read(min(65536,self.left))
                if not d: break
                out.write(d);self.left-=len(d)
        except (BrokenPipeError,ConnectionResetError): pass
http.server.ThreadingHTTPServer(('',int(sys.argv[1]) if len(sys.argv)>1 else 8765),H).serve_forever()
