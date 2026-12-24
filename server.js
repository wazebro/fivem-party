const http=require('http'),fs=require('fs'),crypto=require('crypto');
const ids=[
'wVgepXXw-dA',
'PZUG7JEbQNU',
'vqKhoevF6Rw',
'Vth-FicaNOQ',
'A8aaphmkr6w',
'L_Be-BA_-sE',
'0Vuem1nUOGU',
'puLpPe5u4Kc',
'r30UkkSnsNI',
'FcifM_7yUdQ',
'lmEf7vf04DA',
'jl21TU1iHZA'
'VX9Jez5Xv3Q'
];
const key=process.env.ADMIN_KEY||crypto.randomBytes(18).toString('hex');
let state={index:0,playing:true,started:Date.now(),offset:0};
function position(){return state.offset+(state.playing?(Date.now()-state.started)/1000:0)}
function next(){state={index:(state.index+1)%ids.length,playing:true,started:Date.now(),offset:0}}
const server=http.createServer((req,res)=>{
res.setHeader('Cache-Control','no-store');
const url=new URL(req.url,'http://localhost');
function json(x,code=200){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(x))}
if(url.pathname==='/state')return json({...state,position:position(),now:Date.now(),ids});
if(url.pathname==='/admin'&&req.method==='POST'){
if(req.headers.authorization!=='Bearer '+key)return json({error:'Tiltva'},403);
let body='';req.on('data',c=>{body+=c;if(body.length>1000)req.destroy()});req.on('end',()=>{try{let a=JSON.parse(body);
if(a.action==='next')next();
else if(a.action==='play'&&!state.playing){state.started=Date.now();state.playing=true}
else if(a.action==='pause'&&state.playing){state.offset=position();state.playing=false}
else if(a.action==='select'&&Number.isInteger(a.index)&&a.index>=0&&a.index<ids.length){state={index:a.index,playing:true,started:Date.now(),offset:0}}
else if(a.action==='ended'&&a.index===state.index&&state.playing&&position()>5)next();
else if(!['play','pause','next','select','ended'].includes(a.action))return json({error:'Hibás kérés'},400);
json({ok:true})}catch(e){json({error:'Hibás kérés'},400)}});return;
}
if(url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(__dirname+'/index.html'))}
res.writeHead(404);res.end('Not found');
});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Port:',process.env.PORT||3000,'\nAdmin kulcs:',key));
