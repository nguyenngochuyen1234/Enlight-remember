const fs = require('fs');
async function run() {
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + 'AIzaSyA1U4Q-AmigMsR9yYJUXfvvQj0lumnjwBI');
    const data = await response.json();
    fs.writeFileSync('models_list.txt', data.models.map(m => m.name).join('\n'), 'utf8');
  } catch(e) {
    console.error(e);
  }
}
run();
