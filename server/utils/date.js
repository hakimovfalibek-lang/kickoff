const getTashkentDateStr = (offsetDays = 0) => {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() + offsetDays);
  const tashkent = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tashkent' }));
  const year = tashkent.getFullYear();
  const month = String(tashkent.getMonth() + 1).padStart(2, '0');
  const day = String(tashkent.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTashkentTime = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Tashkent',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

module.exports = { getTashkentDateStr, formatTashkentTime };