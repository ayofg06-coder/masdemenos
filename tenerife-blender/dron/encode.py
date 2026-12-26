import sys,subprocess,post
from multiprocessing import Pool
src,w,out,crf=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]
def j(f):return post.frame(f'{src}/{f:04d}.exr',f).tobytes()
if __name__=='__main__':
    p=subprocess.Popen(f"ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {w}x{w*9//16} -r 30 -i - -i audio.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset slow -crf {crf} -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -t 10 -movflags +faststart {out}".split(),stdin=subprocess.PIPE)
    with Pool(4) as P:
        for b in P.imap(j,range(1,301)):p.stdin.write(b)
    p.stdin.close();print(p.wait())
