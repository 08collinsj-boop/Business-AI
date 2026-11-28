import test from 'node:test';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function runStartup(html, mode) {
  const start = html.indexOf('async function initializeAuthentication(){');
  const end = html.indexOf("\n$('loginForm').addEventListener", start);
  if (start < 0 || end < 0) throw new Error('Missing auth startup source');
  const views = [], warnings = [];
  const goodConfig = {frontendAuthEnabled:true,supabaseUrl:'https://fictional.invalid',supabaseAnonKey:'fictional-test-only'};
  const response = {status:200,ok:true,json:async()=>goodConfig};
  if (mode === '503' || mode === '401' || mode === '404') {response.status=Number(mode);response.ok=false;}
  if (mode === 'bad-json') response.json=async()=>{throw Error('synthetic secret marker');};
  if (mode === 'bad-config') response.json=async()=>({frontendAuthEnabled:true});
  if (mode === 'auth-off') response.json=async()=>({frontendAuthEnabled:false});
  const window = {colzoBackendFetch:async()=>{if(mode==='network')throw Error('synthetic secret marker');return response;},
    supabase:{createClient(){if(mode==='client')throw Error('synthetic secret marker');return {auth:{onAuthStateChange(){},async getSession(){if(mode==='session')throw Error('synthetic secret marker');return {data:{session:null}};}}};}}};
  if(mode==='sdk')delete window.supabase;
  const document={querySelectorAll:()=>[],documentElement:{classList:{toggle(){}}}};
  const execute=new Function('window','document','$','applySelfServiceReferralPolicy','setAuthView','setAppLoading','passwordRecoveryIntentFromLocation','bootstrapAuthSession','console',
    'let frontendAuthEnabled=false,supabaseClient=null,passwordRecoveryActive=false;'+html.slice(start,end)+';return initializeAuthentication();');
  return execute(window,document,()=>null,()=>{},(...args)=>views.push(args),()=>{},()=>false,async()=>{if(mode==='bootstrap')throw Error('synthetic secret marker');},{warn:(...args)=>warnings.push(args)})
    .then(result=>({result,views,warnings}));
}
const cases = [
 ['network','AUTH_CONFIG_REQUEST'],['503','AUTH_CONFIG_HTTP_503'],['401','AUTH_CONFIG_HTTP_401'],
 ['bad-json','AUTH_CONFIG_INVALID'],['bad-config','AUTH_CONFIG_FIELDS'],
 ['sdk','AUTH_SDK_UNAVAILABLE'],['client','AUTH_SDK_INIT'],['session','AUTH_SESSION_STARTUP'],
 ['bootstrap','AUTH_SESSION_BOOTSTRAP']
];
async function verifyFailure(html, mode, code) {
  const result = await runStartup(html,mode);
  const last = result.views.at(-1);
  if (result.result !== true || last?.[0] !== 'auth-required' || !last?.[1]?.includes(code) || JSON.stringify(result).includes('synthetic secret marker')) throw Error('Expected safe fail-closed code '+code);
}
async function verifySuccess(html, mode) {
  const result = await runStartup(html,mode);
  if (mode==='good') {if(result.result!==true || result.warnings.length)throw Error('Successful startup changed');}
  else if(result.result!==false || result.views.at(-1)?.[0]!=='auth-ready' || result.warnings.length)throw Error('Existing disabled-auth path changed');
}
for(const [mode,code] of cases)test('auth startup '+mode+' reports '+code,()=>verifyFailure(html,mode,code));
for(const mode of ['good','404','auth-off'])test('auth startup preserves '+mode,()=>verifySuccess(html,mode));
