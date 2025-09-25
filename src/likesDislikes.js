// Save and get likes/dislikes for each user submission
export function saveLikeDislike(user, type) {
  const all = getAllLikesDislikes();
  if (!all[user]) all[user] = { like: 0, dislike: 0 };
  all[user][type] += 1;
  localStorage.setItem('likesDislikes', JSON.stringify(all));
}

export function getAllLikesDislikes() {
  try {
    return JSON.parse(localStorage.getItem('likesDislikes')) || {};
  } catch {
    return {};
  }
}
