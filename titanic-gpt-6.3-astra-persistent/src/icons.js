const icons={
 camera:'<path d="M5 7h2.7l1.6-2.5h5.4L16.3 7H19a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3.7"/>',
 leave:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 prev:'<path d="M15 5 8 12l7 7"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 mute:'<path d="M4 9h4l5-4v14l-5-4H4zM17 10l4 4m0-4-4 4"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12"/>',
 full:'<path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5"/>',
 restore:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5M4 15h5v5"/>',
 settings:'<path d="M4 7h6m4 0h6M4 17h2m4 0h10"/><circle cx="12" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
 play:'<path fill="currentColor" stroke-width="1" d="M6 4v16l13-8z"/>',
 pause:'<path stroke-width="4" stroke-linecap="butt" d="M7.5 5v14m9-14v14"/>',
 back:'<path d="M4.2 10a8 8 0 1 1 1.2 7M4 4v6h6"/>',
 cut:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m8 16 2.5-5.5L16 8l-2.5 5.5z"/>',
 home:'<path d="m4 11 8-7 8 7v9h-6v-6h-4v6H4z"/>',
 tune:'<path d="M3 6h9m4 0h5M3 12h3m4 0h11M3 18h12m4 0h2"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
 eye:'<path d="M2 12q10-16 20 0Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>'
}
export function icon(button,name,label){
 if(button.dataset.drawn!==name){
  button.querySelector('svg')?.remove()
  button.insertAdjacentHTML('afterbegin','<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>')
  button.dataset.drawn=name
 }
 if(label&&button.title!==label){button.title=label;button.setAttribute('aria-label',label)}
}
