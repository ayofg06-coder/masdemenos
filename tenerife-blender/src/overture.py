# Overture GeoParquet -> local parquet, restricted to the Tenerife bbox. HTTP range reads.
import sys,re,requests,pyarrow as pa,pyarrow.parquet as pq,pyarrow.compute as pc,fsspec
from concurrent.futures import ThreadPoolExecutor
B="https://overturemaps-us-west-2.s3.amazonaws.com/";R="release/2026-12-16.0/"
W,S,E,N=-16.95,27.98,-16.10,28.62
def keys(p):
    out=[];t=None
    while True:
        q={"list-type":2,"prefix":R+p}
        if t:q["continuation-token"]=t
        x=requests.get(B,params=q,timeout=60).text
        out+=re.findall(r"<Key>([^<]+)</Key>",x)
        m=re.search(r"<NextContinuationToken>([^<]+)<",x)
        if not m:return [k for k in out if k.endswith("parquet")]
        t=m[1]
def one(k):
    fs=fsspec.filesystem("https",block_size=2**20)
    for a in range(4):
        try:
            f=pq.ParquetFile(fs.open(B+k),pre_buffer=False);md=f.metadata
            names=[md.schema.column(i).path for i in range(md.num_columns)]
            ix={c:names.index("bbox."+c) for c in("xmin","xmax","ymin","ymax")}
            g=[]
            for r in range(md.num_row_groups):
                s={c:md.row_group(r).column(i).statistics for c,i in ix.items()}
                if s["xmin"].min<=E and s["xmax"].max>=W and s["ymin"].min<=N and s["ymax"].max>=S:g.append(r)
            if not g:return None
            t=f.read_row_groups(g);b=t["bbox"]
            fl=lambda c:pc.struct_field(b,c)
            m=pc.and_(pc.and_(pc.less_equal(fl("xmin"),E),pc.greater_equal(fl("xmax"),W)),pc.and_(pc.less_equal(fl("ymin"),N),pc.greater_equal(fl("ymax"),S)))
            return t.filter(m)
        except Exception as e: err=e
    raise err
for a in sys.argv[1:]:
    ks=keys(a)
    with ThreadPoolExecutor(12) as ex: ts=[t for t in ex.map(one,ks) if t is not None and len(t)]
    t=pa.concat_tables(ts,promote_options="permissive");n=a.strip("/").split("type=")[1]
    pq.write_table(t,f"data/{n}.parquet");print(n,len(ks),"files",len(t),"rows",flush=True)
