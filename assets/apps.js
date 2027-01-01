// The Google script's web app address goes here. It ends in /exec
const APPS_URL='https://script.google.com/macros/s/AKfycbyxTwKlCZL1F0iHpkd9npwEol23zY70yIcXnbVTdPr0pRK0peH8QheuuM7mNOJk-AI/exec';

// Talks to the Google script. Gives back its answer, or throws an Error with a message to show.
async function askApps(body){
  if(!APPS_URL)throw Error("Applications aren't open yet.");
  let data;
  try{data=await(await fetch(APPS_URL,{method:'POST',body:JSON.stringify(body)})).json()}
  catch{throw Error("Couldn't connect. Check your internet and try again.")}
  if(!data.ok)throw Error(data.error);
  return data;
}
