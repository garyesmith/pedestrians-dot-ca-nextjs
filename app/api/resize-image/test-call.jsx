await fetch('/api/resize-image', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://example.com',
    id: '12345' // The row ID in your collisions table
  })
});