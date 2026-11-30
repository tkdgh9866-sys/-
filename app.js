const defaults = { latitude: 37.5642, longitude: 126.935, name: '서울, 신촌', place: '연세대학교 캠퍼스' };
const weatherProfiles = {
  rain: { symbol: '🌧', text: '비, 조금 내리는 중', glow: 'rgba(66,151,196,.2)', title: '빗소리 사이,<br />나만의 작은 쉼표', description: '수업 끝난 오후, 창밖의 빗방울처럼 잔잔하게 번지는 인디 사운드.', tags: ['#오후_공강', '#비오는날_감성', '#인디포크'], art: 'AFTER THE RAIN', query: 'rainy day indie playlist', mood: '차분한 인디' },
  clear: { symbol: '☀️', text: '맑음, 기분 좋은 햇살', glow: 'rgba(222,162,67,.2)', title: '햇살을 따라,<br />가벼운 발걸음', description: '캠퍼스 길을 산책하고 싶은 맑은 날, 청량한 팝으로 채워요.', tags: ['#청량한_등굣길', '#맑은날_산책', '#어쿠스틱팝'], art: 'SUNLIT WALK', query: 'sunny day indie pop playlist', mood: '산뜻한 팝' },
  cloudy: { symbol: '☁️', text: '흐림, 포근한 구름', glow: 'rgba(139,125,169,.19)', title: '구름 아래,<br />느긋한 오후', description: '조금 느리게 흘러가는 하루, 따뜻한 어쿠스틱 사운드와 함께.', tags: ['#느린_오후', '#구름산책', '#어쿠스틱'], art: 'SOFT CLOUDS', query: 'cloudy day acoustic indie playlist', mood: '포근한 어쿠스틱' },
  snow: { symbol: '❄️', text: '눈, 조용히 쌓이는 중', glow: 'rgba(173,188,236,.2)', title: '하얀 캠퍼스,<br />겨울의 플레이리스트', description: '눈 내리는 강의실 밖, 포근한 인디와 로파이로 쉬어가요.', tags: ['#첫눈_오는날', '#겨울_인디', '#포근한_로파이'], art: 'SLOW SNOW', query: 'snowy day indie lofi playlist', mood: '포근한 로파이' },
  night: { symbol: '🌙', text: '맑은 밤, 별이 보여요', glow: 'rgba(135,100,198,.22)', title: '늦은 귀갓길,<br />나를 위한 멜로디', description: '하루를 정리하는 조용한 밤, 부드러운 알앤비와 함께.', tags: ['#늦은_귀갓길', '#밤산책', '#칠알앤비'], art: 'BLUE HOUR', query: 'night walk chill r&b playlist', mood: '잔잔한 R&B' }
};
const trackSets = {
  rain: [ ['비가 오는 날엔', '어쿠루브', '03:42', '비'], ['그대와 나, 설레임', '어쿠스틱 콜라보', '04:06', '숨'], ['우산', '윤하 (YOUNHA)', '03:54', '雨'] ],
  clear: [ ['여행', '볼빨간사춘기', '03:41', '日'], ['파도', '폴킴', '03:28', '파'], ['좋아해', '죠지', '03:12', '好'] ],
  cloudy: [ ['나의 사춘기에게', '볼빨간사춘기', '03:44', '나'], ['그대라는 시', '태연', '03:29', '詩'], ['주저하는 연인들을 위해', '잔나비', '04:25', '연'] ],
  snow: [ ['눈', '자이언티', '03:55', '雪'], ['첫눈처럼 너에게 가겠다', '에일리', '03:50', '첫'], ['겨울을 걷는다', '윤딴딴', '04:03', '冬'] ],
  night: [ ['밤편지', '아이유', '04:13', '밤'], ['Love poem', '아이유', '04:18', 'Lp'], ['Square (2017)', '백예린', '04:24', 'Sq'] ]
};
const contextCopy = {
  walking: { lead: '걷는 중', tags: ['#캠퍼스_산책', '#이어폰_필수'] },
  break: { lead: '공강 시간', tags: ['#오후_공강', '#잠깐의_쉼표'] },
  study: { lead: '과제 중', tags: ['#집중_모드', '#과제_메이트'] }
};
const state = { weather: 'rain', context: 'walking', location: { ...defaults }, forecast: null, selectedTrack: null, toastTimer: null };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const weatherCode = (code, isDay) => {
  if (code === 0) return isDay ? 'clear' : 'night';
  if (code === 1 || code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'cloudy';
  if ([71,73,75,77,85,86].includes(code)) return 'snow';
  if ([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(code)) return 'rain';
  return 'cloudy';
};
const weatherLabel = (type) => ({ rain: '비', clear: '맑음', cloudy: '흐림', snow: '눈', night: '맑음' }[type]);
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('visible'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600); }
function setMode(type) {
  state.weather = type;
  const profile = weatherProfiles[type] || weatherProfiles.cloudy;
  $('#weatherSymbol').textContent = profile.symbol;
  $('#weatherText').textContent = profile.text;
  $('#weatherCard').style.setProperty('--weather-glow', profile.glow);
  $('#playlistTitle').innerHTML = profile.title;
  $('#playlistDescription').textContent = profile.description;
  $('#artCaption').textContent = profile.art;
  const ctx = contextCopy[state.context];
  $('#contextTags').innerHTML = [...ctx.tags, ...profile.tags.slice(1, 2)].map(tag => `<span>${tag}</span>`).join('');
  $('#youtubeButton').href = `https://music.youtube.com/search?q=${encodeURIComponent(profile.query)}`;
  $('#spotifyButton').href = `https://open.spotify.com/search/${encodeURIComponent(profile.query)}`;
  $('#weatherFootnote').textContent = `${ctx.lead} · ${profile.mood} 큐레이션`;
  $('#playlistArt').className = `playlist-art art-${type}`;
  $('#playlistArt').setAttribute('aria-label', `${profile.text} 분위기의 앨범 아트워크`);
  renderTracks();
}
function renderTracks() {
  const tracks = trackSets[state.weather] || trackSets.cloudy;
  $('#visibleTrackCount').textContent = String(tracks.length).padStart(2, '0');
  $('#trackList').innerHTML = tracks.map(([title, artist, duration, cover], index) => `<article class="track-row"><div class="track-cover cover-${index + 1}">${cover}</div><div class="track-info"><strong>${title}</strong><span>${artist}</span></div><span class="track-duration">${duration}</span><button class="track-play" data-track="${index}" aria-label="YouTube Music에서 ${title} 검색">↗</button></article>`).join('');
  $$('.track-play').forEach(button => button.addEventListener('click', () => {
    const [title, artist] = tracks[Number(button.dataset.track)];
    window.open(`https://music.youtube.com/search?q=${encodeURIComponent(`${title} ${artist}`)}`, '_blank', 'noopener,noreferrer');
  }));
}
function setTimeLabel() { const date = new Date(); $('#todayLabel').textContent = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(date); $('#weatherTime').textContent = date.getHours() < 6 || date.getHours() >= 19 ? '밤' : date.getHours() < 12 ? '오전' : '오후'; $('#issueNumber').textContent = String(date.getDate() + 27).padStart(3, '0'); }
function applyWeather(data, location) {
  const current = data.current;
  state.forecast = data;
  state.location = location;
  const type = weatherCode(current.weather_code, Boolean(current.is_day));
  $('#temperature').textContent = Math.round(current.temperature_2m);
  $('#feelsLike').textContent = `체감 ${Math.round(current.apparent_temperature)}°`;
  $('#humidity').textContent = `${Math.round(current.relative_humidity_2m)}%`;
  $('#windSpeed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  const hours = data.hourly;
  const index = Math.max(0, hours.time.findIndex(time => time >= current.time));
  $('#rainChance').textContent = `${hours.precipitation_probability[index] ?? 0}%`;
  $('#locationName').textContent = location.name;
  $('#locationWeather').textContent = `${Math.round(current.temperature_2m)}° ${weatherLabel(type)}`;
  $('#weatherPlace').textContent = location.place || location.name;
  $('#updatedLabel').textContent = '방금 업데이트';
  $('#weatherFootnote').textContent = `${location.name} · 지금 날씨를 반영했어요`;
  setMode(type);
}
async function fetchWeather(location) {
  $('#updatedLabel').textContent = '업데이트 중';
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({ latitude: location.latitude, longitude: location.longitude, current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m', hourly: 'precipitation_probability', timezone: 'auto', forecast_days: '1' }).toString();
  try { const response = await fetch(url); if (!response.ok) throw new Error('weather request failed'); applyWeather(await response.json(), location); }
  catch {
    state.location = location;
    $('#updatedLabel').textContent = '샘플 정보';
    $('#temperature').textContent = '14'; $('#feelsLike').textContent = '체감 13°';
    $('#humidity').textContent = '68%'; $('#windSpeed').textContent = '8 km/h'; $('#rainChance').textContent = '60%';
    $('#locationName').textContent = location.name; $('#locationWeather').textContent = '14° 흐림'; $('#weatherPlace').textContent = location.place || location.name;
    $('#weatherFootnote').textContent = '날씨 연결이 불안정해 기본 추천을 보여드려요';
    setMode('cloudy');
  }
}
async function searchCity(query) {
  if (!query.trim()) return;
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    const aliases = {
      '서울': 'Seoul', '서울특별시': 'Seoul', '부산': 'Busan', '부산광역시': 'Busan',
      '인천': 'Incheon', '인천광역시': 'Incheon', '대구': 'Daegu', '대구광역시': 'Daegu',
      '대전': 'Daejeon', '대전광역시': 'Daejeon', '광주': 'Gwangju', '광주광역시': 'Gwangju',
      '울산': 'Ulsan', '울산광역시': 'Ulsan', '세종': 'Sejong', '세종특별자치시': 'Sejong',
      '제주': 'Jeju', '제주도': 'Jeju', '제주특별자치도': 'Jeju'
    };
    const searchTerm = query.trim();
    const params = { name: aliases[searchTerm] || searchTerm, count: '10', language: 'ko', format: 'json' };
    if (/[가-힣]/.test(query)) params.countryCode = 'KR';
    url.search = new URLSearchParams(params).toString();
    const response = await fetch(url);
    if (!response.ok) throw new Error('geocoding request failed');
    const result = await response.json();
    const normalize = (value) => value.toLocaleLowerCase('ko-KR').replace(/[\s,·-]/g, '');
    const candidates = result.results || [];
    const city = candidates.sort((a, b) => {
      if (aliases[searchTerm]) return (b.population || 0) - (a.population || 0);
      const exactA = normalize(a.name) === normalize(searchTerm) ? 1 : 0;
      const exactB = normalize(b.name) === normalize(searchTerm) ? 1 : 0;
      return exactB - exactA || (b.population || 0) - (a.population || 0);
    })[0];
    if (!city) { showToast('장소를 찾지 못했어요. 다른 이름으로 검색해 주세요.'); return; }
    const area = [city.admin1, city.name].filter((part, index, array) => part && array.indexOf(part) === index).join(', ');
    $('#searchForm').hidden = true;
    await fetchWeather({ latitude: city.latitude, longitude: city.longitude, name: area, place: `${city.name} 주변` });
  } catch { showToast('장소 검색에 실패했어요. 잠시 후 다시 시도해 주세요.'); }
}
function locateUser() {
  if (!navigator.geolocation) { showToast('이 브라우저에서는 위치 기능을 사용할 수 없어요'); return; }
  showToast('현재 위치를 확인하고 있어요');
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    const location = { latitude: coords.latitude, longitude: coords.longitude, name: '내 주변', place: '현재 위치' };
    fetchWeather(location);
  }, () => showToast('위치 권한을 확인하고 다시 시도해 주세요.'), { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
}
function attachEvents() {
  $('#locateButton').addEventListener('click', locateUser);
  $('.location-control').addEventListener('click', (event) => {
    if (event.target.closest('#locateButton')) return;
    $('#searchForm').hidden = false;
    $('#cityInput').focus();
  });
  $('#searchToggle').addEventListener('click', () => { $('#searchForm').hidden = !$('#searchForm').hidden; if (!$('#searchForm').hidden) $('#cityInput').focus(); });
  $('#searchForm').addEventListener('submit', event => { event.preventDefault(); searchCity($('#cityInput').value); });
  $$('.context-chip').forEach(button => button.addEventListener('click', () => {
    state.context = button.dataset.context;
    $$('.context-chip').forEach(chip => chip.classList.toggle('active', chip === button));
    const ctx = contextCopy[state.context]; const profile = weatherProfiles[state.weather];
    $('#contextTags').innerHTML = [...ctx.tags, ...profile.tags.slice(1, 2)].map(tag => `<span>${tag}</span>`).join('');
    $('#weatherFootnote').textContent = `${ctx.lead} · ${profile.mood} 큐레이션`;
  }));
  $('#shuffleButton').addEventListener('click', () => { trackSets[state.weather].sort(() => Math.random() - 0.5); renderTracks(); showToast('트랙 순서를 섞었어요'); });
  $('#shareButton').addEventListener('click', async () => {
    const profile = weatherProfiles[state.weather]; const text = `오늘 ${state.location.name}은(는) ${profile.text}. Weatherly가 고른 오늘의 사운드: ${profile.mood} 🎧`;
    try { if (navigator.share) await navigator.share({ title: '오늘의 Weatherly', text, url: location.href }); else if (navigator.clipboard) { await navigator.clipboard.writeText(`${text}\n${location.href}`); showToast('오늘의 무드를 링크와 함께 복사했어요'); } else { showToast(text); } } catch (error) { if (error.name !== 'AbortError') showToast('공유를 시작하지 못했어요'); }
  });
  $('#profileButton').addEventListener('click', () => showToast('취향 맞춤 기능은 준비 중이에요'));
  $('#navProfile').addEventListener('click', () => showToast('내 취향 기능은 준비 중이에요'));
  $$('.nav-item[href]').forEach(item => item.addEventListener('click', () => { $$('.nav-item').forEach(nav => nav.classList.toggle('active', nav === item)); }));
}
function showSampleWeather() {
  $('#temperature').textContent = '14'; $('#feelsLike').textContent = '체감 13°';
  $('#humidity').textContent = '68%'; $('#windSpeed').textContent = '8 km/h'; $('#rainChance').textContent = '60%';
  $('#weatherText').textContent = '흐림, 포근한 구름';
  $('#locationWeather').textContent = '14° 흐림';
  setMode('cloudy');
}
setTimeLabel(); attachEvents(); showSampleWeather(); fetchWeather(defaults);
