import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';

export function pollyConfig(voice) {
  const engine=process.env.VIDEO_POLLY_ENGINE || 'generative';
  const region=process.env.VIDEO_POLLY_REGION || 'us-east-1';
  const rate=Number(process.env.VIDEO_POLLY_RATE || 100);
  if (!['standard','neural','generative'].includes(engine) || !/^[a-z]{2}-[a-z]+-\d+$/.test(region) || !Number.isFinite(rate) || rate<20 || rate>200) throw new Error('Invalid Polly engine, region or speech rate');
  return {provider:'polly',voice,engine,region,rate,sampleRate:24000};
}

export function pollySsml(text,config) {
  const escaped=text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return `<speak><prosody rate="${config.rate}%">${escaped}</prosody></speak>`;
}

export function synthesizePolly(ssml,config,stem,wave) {
  const input=stem+'.ssml',audio=stem+'.mp3';
  writeFileSync(input,ssml);
  execFileSync('aws',['polly','synthesize-speech','--region',config.region,'--engine',config.engine,'--voice-id',config.voice,'--output-format','mp3','--sample-rate',String(config.sampleRate),'--text-type','ssml','--text','file://'+input,'--cli-connect-timeout','15','--cli-read-timeout','60',audio],{stdio:['ignore','pipe','inherit']});
  execFileSync('/usr/bin/afconvert',['-f','WAVE','-d','LEI16',audio,wave],{stdio:'inherit'});
}
