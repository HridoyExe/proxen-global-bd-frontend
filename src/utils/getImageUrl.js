export const getImageUrl = (url) => {
  if (!url) return '/images/download.jpg';
  
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  
  if (url.startsWith('image/upload/')) {
    return `https://res.cloudinary.com/dsxekqevs/${url}`;
  }
  
  const baseUrl = 'https://proxen-global-bd-chi.vercel.app';
  
  if (url.startsWith('/')) {
    return `${baseUrl}${url}`;
  }
  
  return `${baseUrl}/${url}`;
};
