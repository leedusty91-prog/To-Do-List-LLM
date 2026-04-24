const API_KEY = "AIzaSyD2Q2LR7QmSXjbTju_NTc9c1par1jRhT6c";
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

fetch(url)
  .then(res => res.json())
  .then(data => {
    if (data.models) {
      data.models.forEach(m => {
        if (m.supportedGenerationMethods.includes("generateContent")) {
          console.log(m.name);
        }
      });
    } else {
      console.log(data);
    }
  })
  .catch(console.error);
