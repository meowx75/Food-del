const response = await fetch(
  "http://localhost:5000/api/assignments/1",
  {
    method: "DELETE",
  }
);

const data = await response.json();

console.log(data);