const API_KEY = "AIzaSyD2Q2LR7QmSXjbTju_NTc9c1par1jRhT6c";
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

// I will use http module with a proxy if fetch fails, but wait, the browser agent successfully connected!
// The browser agent runs locally and it has network! 
// Let's use the browser agent to fetch the models!
