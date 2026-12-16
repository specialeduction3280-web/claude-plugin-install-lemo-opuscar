"""Runs the library's edge-tts script with the session's HTTPS proxy passed to edge-tts explicitly
(edge-tts ignores proxy environment variables). Same arguments as core/tts/tts_zh.py."""
import os, sys, runpy, edge_tts
proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
if proxy:
    _orig = edge_tts.Communicate.__init__
    def _init(self, *a, **kw):
        kw.setdefault('proxy', proxy)
        _orig(self, *a, **kw)
    edge_tts.Communicate.__init__ = _init
lib = os.environ['LIB']
sys.argv[0] = os.path.join(lib, 'core/tts/tts_zh.py')
runpy.run_path(sys.argv[0], run_name='__main__')
