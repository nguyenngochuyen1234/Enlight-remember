const { GoogleGenerativeAI } = require('@google/generative-ai');

async function run() {
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + 'AIzaSyA1U4Q-AmigMsR9yYJUXfvvQj0lumnjwBI');
    const data = await response.json();
    console.log(data);
  } catch(e) {
    console.error(e);
  }
}
run();
