// 원본 비율과 투명도를 유지하는 화면별 이미지 경로
const pictures={
 logo:'assets/logo.svg',
 read:'hamsters/hamster-reading.png',
 pencil:'hamsters/hamster-pencil.png',
 teach:'hamsters/hamster-teacher.png',
 happy:'hamsters/hamster-happy.png',
 thinking:'hamsters/hamster-thinking.png',
 cheering:'hamsters/hamster-cheering.png' // 학습 완료 화면용
}
const calendar='<rect x="4" y="5" width="24" height="24" rx="3"/><path d="M4 12H28M10 2V8M22 2V8"/>'
const icons={
 calendar:calendar+'<path stroke-dasharray=".5 5" d="M10 17H23M10 22H23"/>',
 today:calendar+'<path stroke="#347a54" stroke-width="2.6" d="M10 20L14 24L22 16"/>',
 settings:'<path d="M13 3Q16 1 19 3L20 6L23 7L26 6L29 11L26 14V18L29 21L26 26L22 25L20 26L19 29H13L12 26L9 25L6 26L3 21L6 18V14L3 11L6 6L9 7L12 6Z"/><circle cx="16" cy="16" r="5"/>',
 mistakes:'<rect x="6" y="4" width="21" height="25" rx="2"/><path d="M10 2V6M22 2V6M12 11H22M12 16H20M12 21H16M4 11H7M4 21H7"/>',
 record:'<path d="M4 28V17H9V28ZM13 28V11H18V28ZM22 28V4H27V28Z"/>',
 growth:'<path fill="#fff3de" d="M14 4Q16 0 18 4L21 10L28 11Q32 12 29 15L24 20L25 27Q26 31 22 29L16 26L10 29Q6 31 7 27L8 20L3 15Q0 12 4 11L11 10Z"/>',
 home:'<path fill="#55966b" d="M2 15L16 3L30 15H26V28H19V20H13V28H6V15Z"/>',
 cup:'<path d="M8 4H24V12Q24 21 16 22Q8 21 8 12ZM8 7H3Q2 17 9 17M24 7H29Q30 17 23 17M16 22V27M10 28H22M14 12L16 14L19 10"/>',
 back:'<path stroke-width="2.7" d="M26 16H5M15 6L5 16L15 26"/>',
 pen:'<path fill="#60796a" d="M4 28L6 20L22 4Q25 1 28 5Q30 7 27 10L12 26Z"/><path fill="white" d="M4 28L6 20L12 26ZM19 7L25 13"/>',
 eraser:'<path d="M11 27L4 20Q2 18 4 16L17 3Q19 1 21 3L29 11Q31 13 29 15L17 27ZM9 11L21 23M15 27H28"/>',
 undo:'<path stroke-width="2.6" d="M10 5L4 11L10 17M5 11H20C31 11 31 26 20 26H10"/>',
 clear:'<path d="M4 7H28M12 6V3H20V6M7 8L8 28H24L25 8M13 12V23M19 12V23"/>',
 lock:'<rect x="4" y="13" width="24" height="17" fill="#85929c" stroke="none" rx="4"/><path stroke-width="3.5" stroke="#85929c" d="M9 14V9C9 0 23 0 23 9V14"/><path stroke="white" d="M16 19V23"/>',
 math:'<rect x="1.5" y="1.5" width="29" height="29" rx="4" fill="#438960" stroke="#234334" stroke-width="1.4"/><path stroke="#254f38" stroke-width="1.4" d="M16 2V30M2 16H30"/><path stroke="white" stroke-width="1.8" d="M6 9H12M9 6V12M20 9H26M6.5 20.5L11.5 25.5M6.5 25.5L11.5 20.5M20 23H26M23 20V20.1M23 26V26.1"/>',
 english:'<path fill="#70b7fa" stroke="#418ad3" stroke-width="1.5" d="M3 27V6Q3 2 7 2H29V26H7Q4 26 3 27"/><path fill="white" stroke="#418ad3" d="M29 25H6Q1 27 6 30H29L28 28Z"/><path stroke="white" stroke-width="1.5" d="M6 18L8.5 11L11 18M7 16H10M14 11V18H16C20 18 20 14.5 16 14.5H14H16C19 14.5 19 11 16 11ZM26 12C20 8 20 21 26 17"/>',
 next:'<path stroke-width="3" d="M12 7L21 16L12 25"/>',
 close:'<path d="M7 7L25 25M25 7L7 25"/>',
 check:'<path stroke-width="3.2" d="M4 16L12 24L28 8"/>'
}
function art(key,label=''){
 if(pictures[key])return `<img class="art ${key}" src="${pictures[key]}" alt="${label}" draggable="false">`
 return `<svg class="art ${key}" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`
}
