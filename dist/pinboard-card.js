/*! Pinboard Card v1.6.0 | MIT | https://github.com/MickLesk/pinboard-card */
var O="pinboard-card",le="pinboard-card-editor",ht="Pinboard Card",mt="Pictures, notes, checklists and voice memos on one card. Tap to turn to the next page.",gt="https://github.com/MickLesk/pinboard-card",be="1.6.0",ee=["flip","fade","slide","cube","none"],te=["horizontal","vertical"],oe=["image","note"],ye=["cover","contain"],ve=["stack","grid"];var xe=["plain","sticky"],we=["dim","hide"],ke=["manual","due"],Ee=["none","yearly"];var ft=["16:9","4:3","3:2","1:1","3:4","9:16","auto"],ie=["input_text","text"],Te=["input_text","text"];var $="media-source://";var lo={action:"flip"},_t={action:"none"},bt=500,yt=250,vt=40,C={title:"",layout:"stack",columns:0,image_fit:"cover",aspect_ratio:"16:9",transition:"flip",direction:"horizontal",default_side:"image",duration:700,auto_flip:0,auto_advance:0,hover_flip:!1,swipe:!0,show_hint:!0,show_title:!0,show_updated:!0,show_navigation:!0,note_style:"plain",sticky_color:"",expired_slides:"dim",checklist:!0,checklist_writeback:!0,todo_add:!0,todo_show_completed:!0,todo_sort:"manual",show_history:!0,show_expand:!0,upload_target:"image",upload_folder:"pinboard",upload_max_size:1920,upload_crop:!1,ken_burns:!1,show_camera:!0,show_record:!0,tap_action:lo,hold_action:_t,double_tap_action:_t},xt="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c5364"/><stop offset=".5" stop-color="#203a43"/><stop offset="1" stop-color="#0f2027"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><circle cx="500" cy="90" r="46" fill="#ffd166" opacity=".9"/><path d="M0 300 L120 210 L210 270 L330 170 L430 250 L520 200 L640 280 L640 360 L0 360 Z" fill="#06d6a0" opacity=".75"/><path d="M0 330 L90 280 L180 320 L300 250 L420 310 L560 260 L640 320 L640 360 L0 360 Z" fill="#118ab2" opacity=".85"/></svg>');function wt(r,e,t){r.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}function Ae(r,e){if(!r.confirmation)return!0;let t=typeof r.confirmation=="object"&&r.confirmation.text?r.confirmation.text:e;return window.confirm(t)}async function kt(r,e,t,o,i){let n=t.note_entity||t.image_entity||void 0;switch(o.action){case"flip":return"flip";case"expand":return"expand";case"none":case void 0:return!1;case"more-info":{let a=o.entity??n;return a&&wt(r,"hass-more-info",{entityId:a}),!1}case"navigate":return!o.navigation_path||!Ae(o,i)||(o.navigation_replace?window.history.replaceState(null,"",o.navigation_path):window.history.pushState(null,"",o.navigation_path),wt(r,"location-changed",{replace:!!o.navigation_replace})),!1;case"url":return!o.url_path||!Ae(o,i)||window.open(o.url_path,"_blank","noopener"),!1;case"toggle":{let a=o.entity??n;return!a||!e||!Ae(o,i)||await e.callService("homeassistant","toggle",{entity_id:a}),!1}case"perform-action":case"call-service":{let a=o.perform_action??o.service;if(!a||!e)return!1;let[s,d]=a.split(".",2);if(!s||!d||!Ae(o,i))return!1;let l={...o.service_data??o.data??{}};return o.target&&Object.assign(l,o.target),await e.callService(s,d,l),!1}default:return!1}}var Le=class{constructor(e,t,o){this._target=e;this._onAction=t;this._options=o;e.addEventListener("pointerdown",this._onPointerDown);for(let i of["touchstart","touchmove","touchend","touchcancel"])e.addEventListener(i,this._onTouch,{passive:!0});e.addEventListener("pointerup",this._onPointerUp),e.addEventListener("pointercancel",this._onPointerCancel),e.addEventListener("pointermove",this._onPointerMove),e.addEventListener("contextmenu",this._onContextMenu)}_target;_onAction;_options;_holdTimer;_tapTimer;_held=!1;_startX=0;_startY=0;_cancelled=!1;_tracking=!1;_swiped=!1;destroy(){window.clearTimeout(this._holdTimer),window.clearTimeout(this._tapTimer),this._target.removeEventListener("pointerdown",this._onPointerDown),this._target.removeEventListener("pointerup",this._onPointerUp),this._target.removeEventListener("pointercancel",this._onPointerCancel),this._target.removeEventListener("pointermove",this._onPointerMove),this._target.removeEventListener("contextmenu",this._onContextMenu);for(let e of["touchstart","touchmove","touchend","touchcancel"])this._target.removeEventListener(e,this._onTouch)}_onTouch=e=>{this._options.captureTouch?.()&&e.stopPropagation()};_onPointerDown=e=>{!this._options.enabled(e)||e.button!==0||(this._cancelled=!1,this._held=!1,this._tracking=!0,this._swiped=!1,this._startX=e.clientX,this._startY=e.clientY,window.clearTimeout(this._holdTimer),this._holdTimer=window.setTimeout(()=>{this._held=!0,this._onAction("hold")},this._options.holdDelay))};_onPointerMove=e=>{if(!this._tracking||this._swiped)return;let t=e.clientX-this._startX,o=e.clientY-this._startY;if(Math.abs(t)>=this._options.swipeThreshold&&Math.abs(t)>Math.abs(o)*1.5){this._swiped=!0,this._cancel(),this._options.onSwipe?.(t<0?"left":"right");return}this._holdTimer!==void 0&&(Math.abs(t)>10||Math.abs(o)>10)&&this._cancel()};_onPointerCancel=()=>{this._cancel(),this._tracking=!1};_onContextMenu=e=>{(this._holdTimer!==void 0||this._held)&&e.preventDefault()};_onPointerUp=e=>{if(!(!this._tracking||e.button!==0)){if(this._tracking=!1,window.clearTimeout(this._holdTimer),this._holdTimer=void 0,this._cancelled||this._held){this._held=!1;return}if(!this._options.hasDoubleTap()){this._onAction("tap");return}if(this._tapTimer!==void 0){window.clearTimeout(this._tapTimer),this._tapTimer=void 0,this._onAction("double_tap");return}this._tapTimer=window.setTimeout(()=>{this._tapTimer=void 0,this._onAction("tap")},this._options.doubleTapWindow)}};_cancel(){window.clearTimeout(this._holdTimer),this._holdTimer=void 0,this._cancelled=!0}};var Me=["mon","tue","wed","thu","fri","sat","sun"];var co=/^(\d{4})-(\d{2})-(\d{2})$/,uo=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;function V(r){return new Date(r.getFullYear(),r.getMonth(),r.getDate())}function Et(r,e){return Math.round((V(e).getTime()-V(r).getTime())/864e5)}function Se(r){let e=uo.exec(String(r??"").trim());if(!e)return null;let t=Number(e[1]),o=Number(e[2]);return t>24||o>59||t===24&&o>0?null:t*60+o}function ne(r){let e=Array.isArray(r)?r:typeof r=="string"?r.split(/[,\s]+/):[],t=[];for(let o of e){let i=String(o).trim().toLowerCase().slice(0,3);Me.includes(i)&&!t.includes(i)&&t.push(i)}return t}function po(r){return Me[(r.getDay()+6)%7]}function Tt(r){return!!r.weekdays?.length||Se(r.after)!==null||Se(r.before)!==null}function At(r,e=new Date){if(r.weekdays?.length&&!r.weekdays.includes(po(e)))return!1;let t=Se(r.after),o=Se(r.before),i=e.getHours()*60+e.getMinutes();return t!==null&&o!==null?t<=o?i>=t&&i<o:i>=t||i<o:t!==null?i>=t:o!==null?i<o:!0}function Ce(r){let e=String(r??"").trim();if(!e)return null;let t=co.exec(e);if(t){let i=new Date(Number(t[1]),Number(t[2])-1,Number(t[3]));return Number.isNaN(i.getTime())?null:{date:i,allDay:!0}}if(!/^\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}/.test(e))return null;let o=new Date(e.replace(" ","T"));return Number.isNaN(o.getTime())?null:{date:o,allDay:!1}}function Lt(r,e=new Date){let{date:t,allDay:o}=r,i=s=>{let d=new Date(s,t.getMonth()+1,0).getDate();return new Date(s,t.getMonth(),Math.min(t.getDate(),d),t.getHours(),t.getMinutes(),t.getSeconds())},n=i(e.getFullYear());return(o?V(n).getTime()<V(e).getTime():n.getTime()<e.getTime())&&(n=i(e.getFullYear()+1)),{date:n,allDay:o}}function St(r,e=new Date){if(r.allDay){let a=Et(e,r.date);return{value:Math.abs(a),unit:"day",past:a<0}}let t=r.date.getTime()-e.getTime(),o=Math.abs(t),i=t<0;if(o>=864e5)return{value:Math.abs(Et(e,r.date)),unit:"day",past:i};if(o>=36e5)return{value:Math.floor(o/36e5),unit:"hour",past:i};let n=i?Math.floor(o/6e4):Math.ceil(o/6e4);return{value:n,unit:"minute",past:i&&n>0}}function Ct(r,e,t=new Date){let o=V(t),i=new Date(o.getFullYear(),o.getMonth(),o.getDate()+Math.max(1,e)),n=[];for(let{calendar:s,events:d}of r)for(let l of d){let c=Ce(l.start);if(!c)continue;let u=Ce(l.end)??c,p=c.allDay,y=u.date.getTime();if((p?y<=o.getTime():y<=t.getTime())||c.date.getTime()>=i.getTime())continue;let k=c.date.getTime()<o.getTime();n.push({summary:l.summary??"",location:l.location??"",calendar:s,start:c.date,end:u.date,allDay:p,continued:k,day:k?o:V(c.date)})}n.sort((s,d)=>s.day.getTime()-d.day.getTime()||Number(d.allDay)-Number(s.allDay)||s.start.getTime()-d.start.getTime()||s.summary.localeCompare(d.summary));let a=[];for(let{day:s,...d}of n){let l=a[a.length-1];l&&l.day.getTime()===s.getTime()?l.events.push(d):a.push({day:s,events:[d]})}return a}var J=r=>String(r).padStart(2,"0");function We(r){let e=-r.getTimezoneOffset(),t=e>=0?"+":"-",o=Math.abs(e);return`${r.getFullYear()}-${J(r.getMonth()+1)}-${J(r.getDate())}T${J(r.getHours())}:${J(r.getMinutes())}:${J(r.getSeconds())}${t}${J(Math.floor(o/60))}:${J(o%60)}`}function K(r,e,t){return typeof r=="string"&&e.includes(r)?r:t}function I(r,e=""){return r==null?e:String(r)}function W(r,e,t=0,o=Number.POSITIVE_INFINITY){let i=typeof r=="number"?r:Number(r);return Number.isFinite(i)?Math.min(o,Math.max(t,i)):e}function R(r,e){return typeof r=="boolean"?r:r==="true"?!0:r==="false"?!1:e}function De(r,e){return typeof r=="string"?{action:r}:r&&typeof r=="object"&&typeof r.action=="string"?r:e}function Nt(r){if(!r||typeof r!="object")throw new Error("Pinboard: configuration must be an object");let e=r;if(e.transition!==void 0&&!ee.includes(e.transition))throw new Error(`Pinboard: unknown transition "${String(e.transition)}" (use ${ee.join(", ")})`);if(e.direction!==void 0&&!te.includes(e.direction))throw new Error(`Pinboard: unknown direction "${String(e.direction)}" (use ${te.join(", ")})`);if(e.default_side!==void 0&&!oe.includes(e.default_side))throw new Error(`Pinboard: unknown default_side "${String(e.default_side)}" (use ${oe.join(", ")})`);Mt(e,"");for(let o of["slides","images"]){let i=e[o];if(i!==void 0){if(!Array.isArray(i))throw new Error(`Pinboard: ${o} must be a list`);i.forEach((n,a)=>{if(typeof n!="string"){if(!n||typeof n!="object")throw new Error(`Pinboard: ${o}[${a}] must be a URL or an object`);Mt(n,`${o}[${a}].`)}})}}let t=Ie(ue(r).map(Ne)).length;if(t>10)throw new Error(`Pinboard: at most ${10} slides per card (this card has ${t})`)}function Mt(r,e){if(r.note_entity!==void 0&&r.note_entity!==""&&typeof r.note_entity!="string")throw new Error(`Pinboard: ${e}note_entity must be an entity id`);if(r.image_entity!==void 0&&r.image_entity!==""&&typeof r.image_entity!="string")throw new Error(`Pinboard: ${e}image_entity must be an entity id`);for(let t of["image","audio"]){let o=r[t];if(o!=null&&typeof o!="string"&&!(typeof o=="object"&&typeof o.media_content_id=="string"))throw new Error(`Pinboard: ${e}${t} must be a URL, a media-source id or a media object`)}}function _o(r){if(!Array.isArray(r))return[];let e=[];for(let t of r){if(!t||typeof t!="object")continue;let o=W(t.x,Number.NaN,0,100),i=W(t.y,Number.NaN,0,100);!Number.isFinite(o)||!Number.isFinite(i)||e.push({x:o,y:i,label:I(t.label).trim(),icon:I(t.icon).trim(),entity:I(t.entity).trim()})}return e}function ho(r){let e=Array.isArray(r)?r:r?[r]:[],t=[];for(let o of e){if(!o||typeof o!="object")continue;let i={},n=typeof o.entity=="string"?o.entity.trim():"";n&&(i.entity=n,o.state!==void 0&&(i.state=Array.isArray(o.state)?o.state.map(String):String(o.state)),o.state_not!==void 0&&(i.state_not=Array.isArray(o.state_not)?o.state_not.map(String):String(o.state_not)),o.attribute&&(i.attribute=I(o.attribute).trim()));let a=ne(o.weekdays);a.length&&(i.weekdays=a),o.after!==void 0&&o.after!==null&&I(o.after).trim()&&(i.after=I(o.after).trim()),o.before!==void 0&&o.before!==null&&I(o.before).trim()&&(i.before=I(o.before).trim()),!(!i.entity&&!Tt({weekdays:a,after:i.after,before:i.before}))&&t.push(i)}return t}function Dt(r){let e=Array.isArray(r)?r:typeof r=="string"?r.split(","):[],t=[];for(let o of e){if(o==null||typeof o=="object")continue;let i=String(o).trim();i&&!t.includes(i)&&t.push(i)}return t}function Ye(r){if(!(r==null||r===""))return De(r,{action:"none"})}function Ne(r){return{kind:r.kind==="note"||r.kind==="image"||r.kind==="audio"?r.kind:void 0,title:I(r.title).trim(),image:r.image===null||r.image===""?void 0:r.image,image_entity:I(r.image_entity).trim(),note:I(r.note),note_entity:I(r.note_entity).trim(),note_attribute:I(r.note_attribute).trim(),todo_entity:I(r.todo_entity).trim(),expires:I(r.expires).trim(),starts:I(r.starts).trim(),color:I(r.color).trim(),text_color:I(r.text_color).trim(),qr:I(r.qr),qr_entity:I(r.qr_entity).trim(),calendar_entity:Dt(r.calendar_entity),calendar_days:Math.round(W(r.calendar_days,7,1,62)),countdown:I(r.countdown).trim(),countdown_entity:I(r.countdown_entity).trim(),countdown_repeat:K(r.countdown_repeat,Ee,"none"),todo_suggestions:Dt(r.todo_suggestions),markers:_o(r.markers),audio:r.audio===null||r.audio===""?void 0:r.audio,audio_entity:I(r.audio_entity).trim(),visible:ho(r.visible),tap_action:Ye(r.tap_action),hold_action:Ye(r.hold_action),double_tap_action:Ye(r.double_tap_action)}}function It(r,e,t=new Date){return r.every(o=>{let i={weekdays:ne(o.weekdays),after:o.after,before:o.before};if(!At(i,t))return!1;if(!o.entity||!e)return!0;let n=e[o.entity];if(!n)return!1;let a=o.attribute?n.attributes[o.attribute]:n.state,s=a==null?"":String(a);return o.state!==void 0?(Array.isArray(o.state)?o.state:[o.state]).includes(s):o.state_not!==void 0?!(Array.isArray(o.state_not)?o.state_not:[o.state_not]).includes(s):s!==""&&s!=="unavailable"&&s!=="unknown"})}function ce(r){return!!r.audio||!!r.audio_entity}function ue(r){let e=Array.isArray(r.slides)&&r.slides.length>0?r.slides:r.images;return Array.isArray(e)&&e.length>0?e.map(t=>typeof t=="string"?{image:t}:t):[{kind:r.kind,image:r.image,image_entity:r.image_entity,note:r.note,note_entity:r.note_entity,note_attribute:r.note_attribute,todo_entity:r.todo_entity,expires:r.expires,starts:r.starts,color:r.color,text_color:r.text_color,qr:r.qr,qr_entity:r.qr_entity,calendar_entity:r.calendar_entity,calendar_days:r.calendar_days,countdown:r.countdown,countdown_entity:r.countdown_entity,countdown_repeat:r.countdown_repeat,todo_suggestions:r.todo_suggestions,markers:r.markers,audio:r.audio,audio_entity:r.audio_entity,visible:r.visible}]}function ae(r){return!!r.image||!!r.image_entity}function mo(r){let e=r.calendar_entity;return Array.isArray(e)?e.some(t=>String(t).trim()):!!e}function Xe(r){return!!r.countdown||!!r.countdown_entity}function G(r){return!!r.note||!!r.note_entity||!!r.todo_entity||!!r.qr||!!r.qr_entity||mo(r)||Xe(r)}var Pt={note:"",note_entity:"",note_attribute:"",todo_entity:"",qr:"",qr_entity:"",calendar_entity:[],countdown:"",countdown_entity:""};function Ie(r){let e=[];return r.forEach((t,o)=>{let i=ae(t)||t.kind==="image",n=G(t)||t.kind==="note",a=ce(t)||t.kind==="audio";(i||!n&&!a)&&e.push({...t,...Pt,kind:"image",entry:o,audio:void 0,audio_entity:""}),n&&e.push({...t,kind:"note",entry:o,image:void 0,image_entity:"",audio:void 0,audio_entity:""}),a&&e.push({...t,...Pt,kind:"audio",entry:o,image:void 0,image_entity:""})}),e}function Ht(r){let e=ue(r).map(Ne);return{type:r.type,title:I(r.title).trim(),entries:e,slides:Ie(e),layout:K(r.layout,ve,C.layout),columns:Math.round(W(r.columns,C.columns,0,8)),image_fit:K(r.image_fit,ye,C.image_fit),aspect_ratio:I(r.aspect_ratio,C.aspect_ratio).trim()||C.aspect_ratio,transition:K(r.transition,ee,C.transition),direction:K(r.direction,te,C.direction),default_side:K(r.default_side,oe,C.default_side),duration:W(r.duration,C.duration,0,1e4),auto_flip:W(r.auto_flip,C.auto_flip,0,86400),auto_advance:W(r.auto_advance,C.auto_advance,0,86400),hover_flip:R(r.hover_flip,C.hover_flip),swipe:R(r.swipe,C.swipe),show_hint:R(r.show_hint,C.show_hint),show_title:R(r.show_title,C.show_title),show_updated:R(r.show_updated,C.show_updated),show_navigation:R(r.show_navigation,C.show_navigation),note_style:K(r.note_style,xe,C.note_style),sticky_color:I(r.sticky_color).trim(),expired_slides:K(r.expired_slides,we,C.expired_slides),checklist:R(r.checklist,C.checklist),checklist_writeback:R(r.checklist_writeback,C.checklist_writeback),todo_add:R(r.todo_add,C.todo_add),todo_show_completed:R(r.todo_show_completed,C.todo_show_completed),todo_sort:K(r.todo_sort,ke,C.todo_sort),show_history:R(r.show_history,C.show_history),show_expand:R(r.show_expand,C.show_expand),upload_target:r.upload_target==="media"?"media":"image",upload_folder:I(r.upload_folder,C.upload_folder),upload_max_size:Math.round(W(r.upload_max_size,C.upload_max_size,0,8e3)),upload_crop:R(r.upload_crop,C.upload_crop),ken_burns:R(r.ken_burns,C.ken_burns),show_camera:R(r.show_camera,C.show_camera),show_record:R(r.show_record,C.show_record),tap_action:De(r.tap_action,C.tap_action),hold_action:De(r.hold_action,C.hold_action),double_tap_action:De(r.double_tap_action,C.double_tap_action)}}function pe(r){let e=r.trim().toLowerCase();if(!e||e==="auto")return null;let t=e.split(/[:/x]/).map(i=>Number(i.trim()));if(t.length===2&&t.every(i=>Number.isFinite(i)&&i>0))return t[0]/t[1];let o=Number(e);return Number.isFinite(o)&&o>0?o:null}var Qe={editor_templates:"Start with a template",editor_templates_help:"Add a ready-made page without replacing existing content. Choose your own entity for shared lists and editable notes.",editor_template_type:"Template",editor_template_entity:"Entity",editor_template_choose:"Choose an entity",editor_template_add:"Add template page",editor_template_shopping:"Shopping list",editor_template_family:"Family note",editor_template_maintenance:"Maintenance note",editor_template_maintenance_note:`## Maintenance

**Last service:** add a date

**Next service:** add a date

Add the model, spare parts or instructions here.`,editor_template_missing_todo:"No to-do list found. Add a Local To-do list under Settings > Devices & services, then choose its entity here.",editor_template_missing_text:"No text entity found. Create a Text helper under Settings > Devices & services > Helpers, then choose it here.",editor_setup:"Setup tips",editor_setup_missing:"Entity {entity} was not found. Choose an existing entity or create the helper or to-do list first.",editor_setup_unavailable:"Entity {entity} is unavailable or has no known state. Check its integration in Home Assistant.",editor_setup_readonly:"This note is read-only. Editing on the card requires an input_text or text entity with no note attribute.",editor_setup_attribute:"Attribute {attribute} was not found on {entity}. Check the attribute name in Developer tools > States.",editor_setup_checklist:"Checkboxes in YAML notes are read-only. Use a to-do list or a writable text entity to save ticks across devices.",editor_setup_length:"This text entity accepts at most {count} characters. Use to-do item details for longer notes.",note:"Note",photo:"Photo",tapToFlip:"Tap to flip",showNote:"Show note",showPhoto:"Show photo",editNote:"Edit note",save:"Save",cancel:"Cancel",saving:"Saving…",saveFailed:"Saving failed",noImage:"No picture yet",noImageHelp:"Open the card editor to upload or pick a picture.",noNote:"No note yet",noNoteHelp:"Add a note in the card editor or link a text entity.",entityMissing:"Entity {entity} not found",imageError:"The picture could not be loaded",charsLeft:"{count} characters left",todoAdd:"Add an item",todoEmpty:"Nothing to do",todoEmptyHelp:"Add items here or in Home Assistant's to-do view.",todoDone:"Done",todoMissing:"To-do list {entity} not found",todoDetails:"Details",todoEdit:"Edit item",todoDelete:"Delete item",todoOverdue:"Overdue",todoDeleted:"“{title}” deleted",todoClear:"Clear",todoClearHelp:"Remove completed items",todoCleared:"{count} completed items removed",todoDue:"Due",todoDueTime:"Due time",undo:"Undo",todoMove:"Move item",todoTitle:"Title",history:"History",expand:"Enlarge",close:"Close",historyEmpty:"No changes recorded in the last 30 days.",historyLoading:"Loading…",historyUnknownUser:"Automation or system",fmtBold:"Bold",fmtItalic:"Italic",fmtHeading:"Heading",fmtList:"List",fmtChecklist:"Checklist",fmtLink:"Link",fmtPreview:"Preview",fmtPlaceholder:"text",fmtLinkPlaceholder:"link text",updated:"Updated {time}",expired:"Expired",expiresOn:"Until {date}",templateError:"Template error",takePhoto:"Take a photo",audio:"Audio",showAudio:"Play audio",play:"Play",pause:"Pause",record:"Record a memo",stopRecording:"Stop recording",recording:"Recording… {seconds}s",noAudio:"No recording yet",noAudioHelp:"Record a memo or add an audio file in the card editor.",audioError:"The recording could not be loaded",micDenied:"Microphone access was denied",micUnsupported:"Recording is not supported in this browser",uploading:"Uploading…",uploadFailed:"Upload failed",uploadTooLarge:"The file is too large",uploadForbidden:"Only administrators can upload to the media folder",page:"Picture {index} of {total}",slide:"Slide {index} of {total}",nextPicture:"Next picture",previousPicture:"Previous picture",confirm:"Are you sure?",editor_title:"Title",editor_title_help:"Shown on the picture and above the note. Optional.",editor_image:"Picture URL",editor_image_help:"Upload a picture or enter a URL, a /local/ path or a media-source id.",editor_image_entity:"Picture entity (optional)",editor_note_source:"Note from an entity",editor_upload:"Upload picture",editor_clear:"Remove",editor_uploading:"Uploading…",editor_upload_done:"Uploaded. The picture is stored by Home Assistant.",editor_upload_failed:"Upload failed",editor_upload_too_large:"The file is too large",editor_note:"Note",editor_note_help:"Markdown, checklists (- [ ] item) and templates ({{ states('sensor.x') }}) are supported. Ignored when a note entity is set.",editor_expires:"Valid until (optional)",editor_expires_help:'Afterwards the page is dimmed or hidden, see "Expired pages" in Appearance. A time of day can be added in YAML (2026-10-01 18:00).',editor_starts:"Show from (optional)",editor_starts_help:"The page stays hidden until this day. A time of day can be added in YAML (2026-12-01 07:00).",editor_color:"Page colour (optional)",editor_note_style:"Note pages look",note_style_plain:"Plain card",note_style_sticky:"Sticky note",editor_expired_slides:"Expired pages",expired_dim:"Dim and mark",expired_hide:"Hide",editor_checklist:"Interactive checklists",editor_checklist_help:'"- [ ] item" lines become checkboxes. Ticks are saved for notes from an input_text or text entity; in other notes the boxes are read-only. For a real list use a to-do list.',editor_todo_entity:"To-do list (optional)",editor_todo_entity_help:"Shows a todo.* list as a checklist. Ticks and new items go straight to the list, so every device and automation sees them. Create lists under Settings → Devices & services → Local To-do.",editor_todo_add:"Add items on the card",editor_todo_show_completed:"Show completed items",editor_todo_sort:"Order of to-do items",todo_sort_manual:"List order",todo_sort_due:"By due date",editor_show_expand:"Enlarge button and long press open pages in a popup",editor_show_expand_help:"The button appears when a page does not fit the card. A long press does the same unless a hold action is set.",editor_show_history:"History button on notes from entities",editor_show_history_help:"Shows the last changes of the note with time and person, taken from Home Assistant's logbook.",editor_text_color:"Text colour",text_color_auto:"Automatic (contrast to the page colour)",text_color_light:"Light",text_color_dark:"Dark",editor_note_editor:"Note text",editor_note_editor_help:"Plain text works as it is. The buttons add formatting; the preview shows how the note will look.",editor_section_picture:"Picture",editor_section_note:"Note",editor_section_audio:"Audio",editor_section_display:"Display",editor_section_visibility:"Visibility",editor_visible_entity:"Show this page only when",editor_visible_state:"… has the state",editor_visible_help:"Leave the state empty to show the page whenever the entity is available. Several conditions and attributes can be set in YAML. Days and times work with or without an entity: Monday to Friday from 06:30 until 09:00 shows the page on weekday mornings; 22:00 until 06:00 runs over midnight.",editor_section_page_actions:"Actions for this page",editor_page_actions_help:"Override the card's hold and double-tap actions on this page.",editor_section_navigation:"Navigation and timing",editor_section_notes:"Notes and to-do lists",editor_section_actions:"Actions",editor_checklist_writeback:"Write ticks back to the entity",color_none:"Card colour",color_yellow:"Yellow",color_green:"Green",color_blue:"Blue",color_pink:"Pink",color_orange:"Orange",color_purple:"Purple",color_grey:"Grey",editor_note_entity:"Note entity (optional)",editor_note_entity_help:"Read and edit the note from an input_text or text entity. The note can then be changed on the card itself.",editor_note_attribute:"Note attribute (optional)",editor_note_attribute_help:"Read the note from an attribute instead of the entity state.",editor_appearance:"Appearance",editor_behaviour:"Behaviour",editor_transition:"Animation",editor_direction:"Direction",editor_default_side:"Start with",editor_aspect_ratio:"Aspect ratio",editor_image_fit:"Picture fit",editor_duration:"Animation duration",editor_auto_flip:"Auto flip every",editor_auto_flip_help:"0 disables automatic flipping.",editor_hover_flip:"Flip on hover (desktop)",editor_swipe:"Swipe on the card turns pages",editor_swipe_help:"Keeps swipes on the card away from dashboard swipe navigation. Turn off if you would rather swipe between views over the card.",editor_show_updated:"Show when the note was last changed",editor_show_navigation:"Show arrows and dots for several pictures",editor_layout:"Several pictures",layout_stack:"One after another (tap / swipe)",layout_grid:"Side by side as tiles",editor_columns:"Tiles per row",editor_columns_help:"0 fits as many tiles as the width allows.",editor_auto_advance:"Next picture every",editor_auto_advance_help:"0 disables the slideshow.",editor_pages:"Pictures and notes",editor_pages_help:"Up to 10 in any order. A tap on the card shows the next one; swiping and the arrows work too. A picture with a note counts as two.",editor_add_page:"Picture",editor_add_note:"Note",editor_add_audio:"Audio",editor_kind_audio:"Audio",editor_audio:"Audio",editor_audio_help:"Record a memo, upload an audio file, or enter a URL or media-source id. Recordings are stored in the media folder.",editor_audio_url:"Audio URL",editor_audio_entity:"Audio entity (optional)",editor_audio_entity_help:"An input_text / text entity holding the audio address. The card then gets a record button that stores new memos in it.",editor_record:"Record",editor_stop:"Stop",editor_upload_audio:"Upload audio file",editor_show_record:"Record button on audio from an input_text",editor_remove_page:"Remove",editor_page_label:"Picture {index}",editor_kind_image:"Picture",editor_kind_note:"Note",editor_kind_both:"Picture + note",editor_max_slides:"The card holds at most 10 pictures and notes.",editor_page_title:"Title for this picture (optional)",editor_page_title_help:"Falls back to the card title.",editor_move_left:"Move left",editor_move_right:"Move right",editor_upload_settings:"Where uploads are stored",editor_upload_target:"Storage",editor_upload_target_help:"Home Assistant's image storage keeps files in /config/image and serves them by id. The media folder keeps them as normal files under /media, visible in the media browser and in backups.",editor_upload_folder:"Folder in /media",editor_upload_folder_help:"Created on the first upload. Leave empty for the top level.",editor_upload_max_size:"Scale pictures down to",editor_upload_max_size_help:"Longest edge in pixels before upload. 0 keeps the original size.",editor_upload_crop:"Crop uploads to the card's aspect ratio",editor_preview:"Preview",editor_preview_help:"Tap the preview or the button to see the animation.",editor_play:"Play animation",editor_import:"Import from a media folder",editor_import_help:"Adds every picture in a folder below /media as a page, up to the limit of 10.",editor_import_button:"Import",editor_import_done:"{count} pictures added.",editor_import_none:"No pictures found in {folder}.",editor_import_failed:"Import failed",editor_drag_hint:"Drag to reorder",editor_ken_burns:"Slow zoom on pictures (Ken Burns)",editor_show_camera:"Camera button on pictures from an input_text",editor_show_camera_help:"When a picture comes from an input_text or text entity, a camera button on the card takes or picks a new photo and stores its address in the entity.",editor_image_entity_help:"Use the picture of an image, camera or person entity, or an input_text / text entity that holds a picture address.",editor_markers:"Markers on the picture",editor_markers_help:"Click on the preview to add a pin. Select a pin in the list to move it with another click.",editor_marker_label:"Label",editor_marker_icon:"Icon (optional)",editor_marker_entity:"Entity (optional)",editor_marker_remove:"Remove pin",editor_marker_none:"No pins yet.",upload_target_image:"Home Assistant image storage (/config/image)",upload_target_media:"Media folder (/media/…)",editor_upload_forbidden:"Only administrators can upload to the media folder",editor_hold_action:"Hold action",editor_double_tap_action:"Double tap action",editor_actions_help:"Tapping flips the card. Hold and double tap can open more info, navigate, open a URL, toggle an entity or perform an action.",editor_show_hint:"Show flip hint",editor_show_title:"Show title",transition_flip:"3D flip",transition_fade:"Crossfade",transition_slide:"Slide",transition_cube:"Cube",transition_none:"None",direction_horizontal:"Horizontal",direction_vertical:"Vertical",side_image:"Picture",side_note:"Note",fit_cover:"Fill (crop)",fit_contain:"Fit (letterbox)",ratio_auto:"Natural picture size",editor_qr:"QR code (optional)",editor_qr_help:"A link, a Wi-Fi string such as WIFI:T:WPA;S:name;P:password;; or any text. The code is drawn on the page above the note text.",editor_qr_entity:"QR code from an entity (optional)",editor_sticky_color:"Sticky paper colour",editor_sticky_color_help:"Presets switch to a darker shade in dark themes. Any CSS colour works too.",sticky_color_default:"Default (yellow)",qrInvalid:"This text is too long for a QR code.",countdownInvalid:"No date to count down to.",countdownToday:"Today",countdownNow:"Now",countdownUntil:"until {date}",countdownSince:"since {date}",calendarMissing:"Calendar {entity} not found",calendarError:"The calendar could not be loaded",calendarEmpty:"No events in the next {count} days",calendarAllDay:"All day",calendarUntil:"until {time}",todoSuggestions:"Suggestions",todoSuggest:"Add “{title}”",editor_calendar_entity:"Calendars (optional)",editor_calendar_entity_help:"Lists the coming events of one or more calendar entities on the page, grouped by day.",editor_calendar_days:"Days ahead",editor_countdown:"Count down to (optional)",editor_countdown_help:"Shows the days left until this date in large type, and the days since afterwards. A time can be added in YAML (2026-12-24 18:00).",editor_countdown_entity:"Count down to an entity's date (optional)",editor_countdown_entity_help:"An input_datetime, a timestamp sensor or any entity whose state is a date.",editor_countdown_repeat:"Repeat",countdown_repeat_none:"Once",countdown_repeat_yearly:"Every year (birthdays, holidays)",editor_todo_suggestions:"Quick-add suggestions (optional)",editor_todo_suggestions_help:"Comma-separated items offered as buttons under the list, such as Milk, Bread, Eggs. Items already on the list are hidden.",editor_visible_weekdays:"… on these days",editor_visible_after:"… from",editor_visible_before:"… until",weekday_mon:"Monday",weekday_tue:"Tuesday",weekday_wed:"Wednesday",weekday_thu:"Thursday",weekday_fri:"Friday",weekday_sat:"Saturday",weekday_sun:"Sunday",editor_section_dates:"Calendar and countdown"},go={editor_templates:"Mit einer Vorlage starten",editor_templates_help:"Eine fertige Seite ergänzen, ohne vorhandene Inhalte zu ersetzen. Für gemeinsame Listen und editierbare Notizen eine eigene Entität auswählen.",editor_template_type:"Vorlage",editor_template_entity:"Entität",editor_template_choose:"Entität auswählen",editor_template_add:"Vorlagenseite hinzufügen",editor_template_shopping:"Einkaufsliste",editor_template_family:"Familiennotiz",editor_template_maintenance:"Wartungsnotiz",editor_template_maintenance_note:`## Wartung

**Letzte Wartung:** Datum ergänzen

**Nächste Wartung:** Datum ergänzen

Hier Modell, Ersatzteile oder Anweisungen ergänzen.`,editor_template_missing_todo:"Keine Aufgabenliste gefunden. Unter Einstellungen > Geräte & Dienste eine lokale Aufgabenliste hinzufügen und hier ihre Entität auswählen.",editor_template_missing_text:"Keine Text-Entität gefunden. Unter Einstellungen > Geräte & Dienste > Helfer einen Text-Helfer erstellen und hier auswählen.",editor_setup:"Hinweise zur Einrichtung",editor_setup_missing:"Entität {entity} wurde nicht gefunden. Eine vorhandene Entität auswählen oder zuerst den Helfer bzw. die Aufgabenliste erstellen.",editor_setup_unavailable:"Entität {entity} ist nicht verfügbar oder hat keinen bekannten Zustand. Ihre Integration in Home Assistant prüfen.",editor_setup_readonly:"Diese Notiz ist schreibgeschützt. Zum Bearbeiten auf der Karte wird eine input_text- oder text-Entität ohne Notiz-Attribut benötigt.",editor_setup_attribute:"Attribut {attribute} wurde bei {entity} nicht gefunden. Den Namen unter Entwicklerwerkzeuge > Zustände prüfen.",editor_setup_checklist:"Checkboxen in YAML-Notizen sind schreibgeschützt. Eine Aufgabenliste oder eine beschreibbare Text-Entität verwenden, um Häkchen geräteübergreifend zu speichern.",editor_setup_length:"Diese Text-Entität erlaubt höchstens {count} Zeichen. Für längere Notizen die Details von Aufgaben verwenden.",note:"Notiz",photo:"Foto",tapToFlip:"Tippen zum Umdrehen",showNote:"Notiz anzeigen",showPhoto:"Foto anzeigen",editNote:"Notiz bearbeiten",save:"Speichern",cancel:"Abbrechen",saving:"Speichern…",saveFailed:"Speichern fehlgeschlagen",noImage:"Noch kein Bild",noImageHelp:"Öffne den Karteneditor, um ein Bild hochzuladen oder auszuwählen.",noNote:"Noch keine Notiz",noNoteHelp:"Füge im Karteneditor eine Notiz hinzu oder verknüpfe eine Text-Entität.",entityMissing:"Entität {entity} nicht gefunden",imageError:"Das Bild konnte nicht geladen werden",charsLeft:"{count} Zeichen übrig",todoAdd:"Punkt hinzufügen",todoEmpty:"Nichts zu tun",todoEmptyHelp:"Punkte hier oder in der To-do-Ansicht von Home Assistant hinzufügen.",todoDone:"Erledigt",todoMissing:"To-do-Liste {entity} nicht gefunden",todoDetails:"Details",todoEdit:"Punkt bearbeiten",todoDelete:"Punkt löschen",todoOverdue:"Überfällig",todoDeleted:"„{title}“ gelöscht",todoClear:"Leeren",todoClearHelp:"Erledigte Punkte entfernen",todoCleared:"{count} erledigte Punkte entfernt",todoDue:"Fällig",todoDueTime:"Uhrzeit",undo:"Rückgängig",todoMove:"Punkt verschieben",todoTitle:"Titel",history:"Verlauf",expand:"Vergrößern",close:"Schließen",historyEmpty:"In den letzten 30 Tagen wurden keine Änderungen aufgezeichnet.",historyLoading:"Wird geladen…",historyUnknownUser:"Automation oder System",fmtBold:"Fett",fmtItalic:"Kursiv",fmtHeading:"Überschrift",fmtList:"Liste",fmtChecklist:"Checkliste",fmtLink:"Link",fmtPreview:"Vorschau",fmtPlaceholder:"Text",fmtLinkPlaceholder:"Linktext",updated:"Geändert {time}",expired:"Abgelaufen",expiresOn:"Bis {date}",templateError:"Template-Fehler",takePhoto:"Foto aufnehmen",audio:"Audio",showAudio:"Audio abspielen",play:"Abspielen",pause:"Pause",record:"Memo aufnehmen",stopRecording:"Aufnahme beenden",recording:"Aufnahme… {seconds}s",noAudio:"Noch keine Aufnahme",noAudioHelp:"Nimm ein Memo auf oder füge im Karteneditor eine Audiodatei hinzu.",audioError:"Die Aufnahme konnte nicht geladen werden",micDenied:"Zugriff auf das Mikrofon wurde verweigert",micUnsupported:"Aufnehmen wird in diesem Browser nicht unterstützt",uploading:"Wird hochgeladen…",uploadFailed:"Upload fehlgeschlagen",uploadTooLarge:"Die Datei ist zu groß",uploadForbidden:"Nur Administratoren können in den Medienordner hochladen",page:"Bild {index} von {total}",slide:"Seite {index} von {total}",nextPicture:"Nächstes Bild",previousPicture:"Vorheriges Bild",confirm:"Bist du sicher?",editor_title:"Titel",editor_title_help:"Wird auf dem Bild und über der Notiz angezeigt. Optional.",editor_image:"Bild-URL",editor_image_help:"Bild hochladen oder eine URL, einen /local/-Pfad oder eine media-source-ID eingeben.",editor_image_entity:"Bild-Entität (optional)",editor_note_source:"Notiz aus einer Entität",editor_upload:"Bild hochladen",editor_clear:"Entfernen",editor_uploading:"Wird hochgeladen…",editor_upload_done:"Hochgeladen. Home Assistant speichert das Bild.",editor_upload_failed:"Upload fehlgeschlagen",editor_upload_too_large:"Die Datei ist zu groß",editor_note:"Notiz",editor_note_help:"Markdown, Checklisten (- [ ] Punkt) und Templates ({{ states('sensor.x') }}) werden unterstützt. Wird ignoriert, wenn eine Notiz-Entität gesetzt ist.",editor_expires:"Gültig bis (optional)",editor_expires_help:"Danach wird die Seite abgeblendet oder ausgeblendet, siehe „Abgelaufene Seiten“ unter Darstellung. Eine Uhrzeit lässt sich per YAML ergänzen (2026-10-01 18:00).",editor_starts:"Anzeigen ab (optional)",editor_starts_help:"Bis zu diesem Tag bleibt die Seite ausgeblendet. Eine Uhrzeit lässt sich per YAML ergänzen (2026-12-01 07:00).",editor_color:"Seitenfarbe (optional)",editor_note_style:"Aussehen der Notizseiten",note_style_plain:"Schlichte Karte",note_style_sticky:"Haftnotiz",editor_expired_slides:"Abgelaufene Seiten",expired_dim:"Abblenden und markieren",expired_hide:"Ausblenden",editor_checklist:"Interaktive Checklisten",editor_checklist_help:"Zeilen mit „- [ ] Punkt“ werden zu Kästchen. Bei Notizen aus input_text oder text werden Haken gespeichert; in anderen Notizen sind die Kästchen nur Anzeige. Für eine echte Liste eine To-do-Liste verwenden.",editor_todo_entity:"To-do-Liste (optional)",editor_todo_entity_help:"Zeigt eine todo.*-Liste als Checkliste. Haken und neue Punkte gehen direkt in die Liste, jedes Gerät und jede Automation sieht sie. Listen anlegen unter Einstellungen → Geräte & Dienste → Lokale To-do-Liste.",editor_todo_add:"Punkte auf der Karte hinzufügen",editor_todo_show_completed:"Erledigte Punkte anzeigen",editor_todo_sort:"Reihenfolge der To-do-Punkte",todo_sort_manual:"Wie in der Liste",todo_sort_due:"Nach Fälligkeit",editor_show_expand:"Vergrößern-Button und langes Drücken öffnen Seiten als Popup",editor_show_expand_help:"Der Button erscheint, wenn eine Seite nicht in die Karte passt. Langes Drücken macht dasselbe, solange keine Hold-Aktion gesetzt ist.",editor_show_history:"Verlaufs-Button bei Notizen aus Entitäten",editor_show_history_help:"Zeigt die letzten Änderungen der Notiz mit Zeit und Person aus dem Logbuch von Home Assistant.",editor_text_color:"Textfarbe",text_color_auto:"Automatisch (Kontrast zur Seitenfarbe)",text_color_light:"Hell",text_color_dark:"Dunkel",editor_note_editor:"Notiztext",editor_note_editor_help:"Einfacher Text funktioniert so, wie er ist. Die Buttons fügen Formatierung hinzu; die Vorschau zeigt, wie die Notiz aussehen wird.",editor_section_picture:"Bild",editor_section_note:"Notiz",editor_section_audio:"Audio",editor_section_display:"Anzeige",editor_section_visibility:"Sichtbarkeit",editor_visible_entity:"Seite nur zeigen, wenn",editor_visible_state:"… den Zustand hat",editor_visible_help:"Zustand leer lassen, um die Seite zu zeigen, sobald die Entität verfügbar ist. Mehrere Bedingungen und Attribute gehen per YAML. Tage und Uhrzeiten wirken mit oder ohne Entität: Montag bis Freitag ab 06:30 bis 09:00 zeigt die Seite an Werktagen morgens; 22:00 bis 06:00 reicht über Mitternacht.",editor_section_page_actions:"Aktionen für diese Seite",editor_page_actions_help:"Überschreibt die Aktionen der Karte für langes Drücken und Doppeltipp auf dieser Seite.",editor_section_navigation:"Navigation und Zeit",editor_section_notes:"Notizen und To-do-Listen",editor_section_actions:"Aktionen",editor_checklist_writeback:"Haken in die Entität zurückschreiben",color_none:"Kartenfarbe",color_yellow:"Gelb",color_green:"Grün",color_blue:"Blau",color_pink:"Rosa",color_orange:"Orange",color_purple:"Lila",color_grey:"Grau",editor_note_entity:"Notiz-Entität (optional)",editor_note_entity_help:"Notiz aus einer input_text- oder text-Entität lesen und bearbeiten. Die Notiz lässt sich dann direkt auf der Karte ändern.",editor_note_attribute:"Notiz-Attribut (optional)",editor_note_attribute_help:"Notiz aus einem Attribut statt aus dem Zustand der Entität lesen.",editor_appearance:"Darstellung",editor_behaviour:"Verhalten",editor_transition:"Animation",editor_direction:"Richtung",editor_default_side:"Startseite",editor_aspect_ratio:"Seitenverhältnis",editor_image_fit:"Bildanpassung",editor_duration:"Animationsdauer",editor_auto_flip:"Automatisch umdrehen alle",editor_auto_flip_help:"0 deaktiviert das automatische Umdrehen.",editor_hover_flip:"Beim Überfahren umdrehen (Desktop)",editor_swipe:"Wischen auf der Karte blättert",editor_swipe_help:"Hält Wischgesten auf der Karte von der Swipe-Navigation des Dashboards fern. Ausschalten, wenn du über der Karte lieber zwischen Ansichten wischen willst.",editor_show_updated:"Anzeigen, wann die Notiz zuletzt geändert wurde",editor_show_navigation:"Pfeile und Punkte bei mehreren Bildern anzeigen",editor_layout:"Mehrere Bilder",layout_stack:"Nacheinander (tippen / wischen)",layout_grid:"Nebeneinander als Kacheln",editor_columns:"Kacheln pro Zeile",editor_columns_help:"0 nimmt so viele Kacheln nebeneinander, wie die Breite erlaubt.",editor_auto_advance:"Nächstes Bild alle",editor_auto_advance_help:"0 deaktiviert die Diashow.",editor_pages:"Bilder und Notizen",editor_pages_help:"Bis zu 10 in beliebiger Reihenfolge. Ein Tipp auf die Karte zeigt die nächste Seite, Wischen und Pfeile gehen auch. Ein Bild mit Notiz zählt als zwei.",editor_add_page:"Bild",editor_add_note:"Notiz",editor_add_audio:"Audio",editor_kind_audio:"Audio",editor_audio:"Audio",editor_audio_help:"Memo aufnehmen, Audiodatei hochladen oder eine URL bzw. media-source-ID eingeben. Aufnahmen landen im Medienordner.",editor_audio_url:"Audio-URL",editor_audio_entity:"Audio-Entität (optional)",editor_audio_entity_help:"Eine input_text- / text-Entität mit der Audio-Adresse. Die Karte bekommt dann einen Aufnahme-Button, der neue Memos dort speichert.",editor_record:"Aufnehmen",editor_stop:"Stopp",editor_upload_audio:"Audiodatei hochladen",editor_show_record:"Aufnahme-Button bei Audio aus einem input_text",editor_remove_page:"Entfernen",editor_page_label:"Bild {index}",editor_kind_image:"Bild",editor_kind_note:"Notiz",editor_kind_both:"Bild + Notiz",editor_max_slides:"Die Karte fasst höchstens 10 Bilder und Notizen.",editor_page_title:"Titel für dieses Bild (optional)",editor_page_title_help:"Sonst gilt der Kartentitel.",editor_move_left:"Nach links",editor_move_right:"Nach rechts",editor_upload_settings:"Speicherort für Uploads",editor_upload_target:"Speicher",editor_upload_target_help:"Der Bildspeicher von Home Assistant legt Dateien unter /config/image ab und liefert sie per ID aus. Der Medienordner speichert sie als normale Dateien unter /media, sichtbar im Medienbrowser und in Backups.",editor_upload_folder:"Ordner in /media",editor_upload_folder_help:"Wird beim ersten Upload angelegt. Leer lassen für die oberste Ebene.",editor_upload_max_size:"Bilder verkleinern auf",editor_upload_max_size_help:"Längste Kante in Pixeln vor dem Upload. 0 behält die Originalgröße.",editor_upload_crop:"Uploads auf das Seitenverhältnis der Karte zuschneiden",editor_preview:"Vorschau",editor_preview_help:"Auf die Vorschau oder den Button tippen, um die Animation zu sehen.",editor_play:"Animation abspielen",editor_import:"Aus einem Medienordner importieren",editor_import_help:"Fügt jedes Bild eines Ordners unter /media als Seite hinzu, bis zur Grenze von 10.",editor_import_button:"Importieren",editor_import_done:"{count} Bilder hinzugefügt.",editor_import_none:"Keine Bilder in {folder} gefunden.",editor_import_failed:"Import fehlgeschlagen",editor_drag_hint:"Ziehen zum Sortieren",editor_ken_burns:"Langsamer Zoom auf Bildern (Ken Burns)",editor_show_camera:"Kamera-Button bei Bildern aus einem input_text",editor_show_camera_help:"Kommt ein Bild aus einer input_text- oder text-Entität, nimmt ein Kamera-Button auf der Karte ein neues Foto auf und speichert dessen Adresse in der Entität.",editor_image_entity_help:"Bild einer image-, camera- oder person-Entität verwenden, oder einer input_text- / text-Entität, die eine Bildadresse enthält.",editor_markers:"Marker auf dem Bild",editor_markers_help:"In die Vorschau klicken, um einen Pin zu setzen. Einen Pin in der Liste auswählen, um ihn mit einem weiteren Klick zu verschieben.",editor_marker_label:"Beschriftung",editor_marker_icon:"Icon (optional)",editor_marker_entity:"Entität (optional)",editor_marker_remove:"Pin entfernen",editor_marker_none:"Noch keine Pins.",upload_target_image:"Bildspeicher von Home Assistant (/config/image)",upload_target_media:"Medienordner (/media/…)",editor_upload_forbidden:"Nur Administratoren können in den Medienordner hochladen",editor_hold_action:"Aktion bei langem Drücken",editor_double_tap_action:"Aktion bei Doppeltipp",editor_actions_help:"Tippen dreht die Karte um. Langes Drücken und Doppeltipp können „Mehr Infos“ öffnen, navigieren, eine URL öffnen, eine Entität umschalten oder eine Aktion ausführen.",editor_show_hint:"Hinweis zum Umdrehen anzeigen",editor_show_title:"Titel anzeigen",transition_flip:"3D-Flip",transition_fade:"Überblenden",transition_slide:"Schieben",transition_cube:"Würfel",transition_none:"Keine",direction_horizontal:"Horizontal",direction_vertical:"Vertikal",side_image:"Bild",side_note:"Notiz",fit_cover:"Füllen (zuschneiden)",fit_contain:"Einpassen (Ränder)",ratio_auto:"Natürliche Bildgröße",editor_qr:"QR-Code (optional)",editor_qr_help:"Ein Link, ein WLAN-String wie WIFI:T:WPA;S:Name;P:Passwort;; oder beliebiger Text. Der Code steht auf der Seite über dem Notiztext.",editor_qr_entity:"QR-Code aus einer Entität (optional)",editor_sticky_color:"Papierfarbe der Haftnotizen",editor_sticky_color_help:"Vorgaben wechseln in dunklen Themes zu einem dunkleren Ton. Jede CSS-Farbe geht ebenfalls.",sticky_color_default:"Standard (gelb)",qrInvalid:"Dieser Text ist zu lang für einen QR-Code.",countdownInvalid:"Kein Datum für den Countdown.",countdownToday:"Heute",countdownNow:"Jetzt",countdownUntil:"bis {date}",countdownSince:"seit {date}",calendarMissing:"Kalender {entity} nicht gefunden",calendarError:"Der Kalender konnte nicht geladen werden",calendarEmpty:"Keine Termine in den nächsten {count} Tagen",calendarAllDay:"Ganztägig",calendarUntil:"bis {time}",todoSuggestions:"Vorschläge",todoSuggest:"„{title}“ hinzufügen",editor_calendar_entity:"Kalender (optional)",editor_calendar_entity_help:"Zeigt die nächsten Termine eines oder mehrerer Kalender auf der Seite, nach Tagen geordnet.",editor_calendar_days:"Tage im Voraus",editor_countdown:"Countdown bis (optional)",editor_countdown_help:"Zeigt groß die Tage bis zu diesem Datum und danach die Tage seitdem. Eine Uhrzeit kann im YAML ergänzt werden (2026-12-24 18:00).",editor_countdown_entity:"Countdown bis zum Datum einer Entität (optional)",editor_countdown_entity_help:"Ein input_datetime, ein Zeitstempel-Sensor oder jede Entität, deren Zustand ein Datum ist.",editor_countdown_repeat:"Wiederholen",countdown_repeat_none:"Einmalig",countdown_repeat_yearly:"Jedes Jahr (Geburtstage, Feiertage)",editor_todo_suggestions:"Vorschläge zum schnellen Hinzufügen (optional)",editor_todo_suggestions_help:"Durch Kommas getrennte Einträge, die als Knöpfe unter der Liste erscheinen, etwa Milch, Brot, Eier. Was schon auf der Liste steht, wird ausgeblendet.",editor_visible_weekdays:"… an diesen Tagen",editor_visible_after:"… ab",editor_visible_before:"… bis",weekday_mon:"Montag",weekday_tue:"Dienstag",weekday_wed:"Mittwoch",weekday_thu:"Donnerstag",weekday_fri:"Freitag",weekday_sat:"Samstag",weekday_sun:"Sonntag",editor_section_dates:"Kalender und Countdown"},fo={editor_templates:"Begin met een sjabloon",editor_templates_help:"Voeg een kant-en-klare pagina toe zonder bestaande inhoud te vervangen. Kies een eigen entiteit voor gedeelde lijsten en bewerkbare notities.",editor_template_type:"Sjabloon",editor_template_entity:"Entiteit",editor_template_choose:"Kies een entiteit",editor_template_add:"Sjabloonpagina toevoegen",editor_template_shopping:"Boodschappenlijst",editor_template_family:"Familienotitie",editor_template_maintenance:"Onderhoudsnotitie",editor_template_maintenance_note:`## Onderhoud

**Laatste onderhoud:** voeg een datum toe

**Volgend onderhoud:** voeg een datum toe

Voeg hier het model, onderdelen of instructies toe.`,editor_template_missing_todo:"Geen takenlijst gevonden. Voeg een Local To-do-lijst toe onder Instellingen > Apparaten & diensten en kies hier de entiteit.",editor_template_missing_text:"Geen tekstentiteit gevonden. Maak een teksthelper onder Instellingen > Apparaten & diensten > Helpers en kies deze hier.",editor_setup:"Insteltips",editor_setup_missing:"Entiteit {entity} is niet gevonden. Kies een bestaande entiteit of maak eerst de helper of takenlijst.",editor_setup_unavailable:"Entiteit {entity} is niet beschikbaar of heeft geen bekende status. Controleer de integratie in Home Assistant.",editor_setup_readonly:"Deze notitie is alleen-lezen. Bewerken op de kaart vereist een input_text- of text-entiteit zonder notitieattribuut.",editor_setup_attribute:"Attribuut {attribute} is niet gevonden op {entity}. Controleer de naam onder Ontwikkelaarstools > Statussen.",editor_setup_checklist:"Selectievakjes in YAML-notities zijn alleen-lezen. Gebruik een takenlijst of schrijfbare tekstentiteit om vinkjes op alle apparaten op te slaan.",editor_setup_length:"Deze tekstentiteit accepteert maximaal {count} tekens. Gebruik taakdetails voor langere notities.",editor_note_entity:"Notitie-entiteit (optioneel)",editor_note_entity_help:"Lees en bewerk de notitie uit een input_text- of text-entiteit. De notitie kan dan op de kaart zelf worden gewijzigd.",note:"Notitie",photo:"Foto",tapToFlip:"Tik om om te draaien",showNote:"Notitie tonen",showPhoto:"Foto tonen",editNote:"Notitie bewerken",save:"Opslaan",cancel:"Annuleren",saving:"Opslaan…",saveFailed:"Opslaan mislukt",noImage:"Nog geen foto",noImageHelp:"Open de kaarteditor om een foto te uploaden of te kiezen.",noNote:"Nog geen notitie",noNoteHelp:"Voeg een notitie toe in de kaarteditor of koppel een tekstentiteit.",entityMissing:"Entiteit {entity} niet gevonden",imageError:"De foto kon niet worden geladen",charsLeft:"{count} tekens over",todoAdd:"Item toevoegen",todoEmpty:"Niets te doen",todoEmptyHelp:"Voeg hier items toe of in de takenweergave van Home Assistant.",todoDone:"Klaar",todoMissing:"Takenlijst {entity} niet gevonden",updated:"Bijgewerkt {time}",expired:"Verlopen",expiresOn:"Tot {date}",templateError:"Sjabloonfout",takePhoto:"Foto maken",audio:"Audio",showAudio:"Audio afspelen",play:"Afspelen",pause:"Pauze",record:"Memo opnemen",stopRecording:"Opname stoppen",recording:"Opnemen… {seconds}s",noAudio:"Nog geen opname",noAudioHelp:"Neem een memo op of voeg een audiobestand toe in de kaarteditor.",audioError:"De opname kon niet worden geladen",micDenied:"Toegang tot de microfoon is geweigerd",micUnsupported:"Opnemen wordt in deze browser niet ondersteund",uploading:"Uploaden…",uploadFailed:"Upload mislukt",uploadTooLarge:"Het bestand is te groot",uploadForbidden:"Alleen beheerders kunnen naar de mediamap uploaden",page:"Foto {index} van {total}",slide:"Pagina {index} van {total}",nextPicture:"Volgende foto",previousPicture:"Vorige foto",confirm:"Weet je het zeker?",editor_title:"Titel",editor_title_help:"Wordt op de foto en boven de notitie getoond. Optioneel.",editor_image:"Foto-URL",editor_image_help:"Upload een foto of voer een URL, een /local/-pad of een media-source-id in.",editor_image_entity:"Foto-entiteit (optioneel)",editor_note_source:"Notitie uit een entiteit",editor_upload:"Foto uploaden",editor_clear:"Verwijderen",editor_uploading:"Uploaden…",editor_upload_done:"Geüpload. Home Assistant bewaart de foto.",editor_upload_failed:"Upload mislukt",editor_upload_too_large:"Het bestand is te groot",editor_note:"Notitie",editor_note_help:"Markdown, checklists (- [ ] item) en sjablonen ({{ states('sensor.x') }}) worden ondersteund. Genegeerd als een notitie-entiteit is ingesteld.",editor_expires:"Geldig tot (optioneel)",editor_expires_help:`Daarna wordt de pagina gedimd of verborgen, zie "Verlopen pagina's" onder Weergave.`,editor_starts:"Tonen vanaf (optioneel)",editor_starts_help:"Tot deze dag blijft de pagina verborgen.",editor_color:"Paginakleur (optioneel)",editor_note_style:"Uiterlijk van notitiepagina's",note_style_plain:"Gewone kaart",note_style_sticky:"Plaknotitie",editor_expired_slides:"Verlopen pagina's",expired_dim:"Dimmen en markeren",expired_hide:"Verbergen",editor_checklist:"Interactieve checklists",editor_checklist_help:'Regels met "- [ ] item" worden selectievakjes. Vinkjes worden opgeslagen voor notities uit een input_text- of text-entiteit; in andere notities zijn ze alleen-lezen. Gebruik een takenlijst voor een echte lijst.',editor_todo_entity:"Takenlijst (optioneel)",editor_todo_entity_help:"Toont een todo.*-lijst als checklist. Vinkjes en nieuwe items gaan direct naar de lijst. Maak lijsten aan onder Instellingen → Apparaten & diensten → Lokale takenlijst.",editor_todo_add:"Items toevoegen op de kaart",editor_todo_show_completed:"Afgeronde items tonen",editor_todo_sort:"Volgorde van takenitems",todo_sort_manual:"Volgorde van de lijst",todo_sort_due:"Op vervaldatum",editor_section_picture:"Foto",editor_section_note:"Notitie",editor_section_audio:"Audio",editor_section_display:"Weergave",editor_section_visibility:"Zichtbaarheid",editor_visible_entity:"Deze pagina alleen tonen als",editor_visible_state:"… de status heeft",editor_visible_help:"Laat de status leeg om de pagina te tonen zodra de entiteit beschikbaar is. Meerdere voorwaarden en attributen kunnen in YAML. Dagen en tijden werken met of zonder entiteit: maandag tot vrijdag vanaf 06:30 tot 09:00 toont de pagina op doordeweekse ochtenden; 22:00 tot 06:00 loopt over middernacht.",editor_section_page_actions:"Acties voor deze pagina",editor_page_actions_help:"Overschrijft de acties van de kaart voor lang indrukken en dubbeltikken op deze pagina.",editor_section_navigation:"Navigatie en tijd",editor_section_notes:"Notities en takenlijsten",editor_section_actions:"Acties",editor_checklist_writeback:"Vinkjes terugschrijven naar de entiteit",color_none:"Kaartkleur",color_yellow:"Geel",color_green:"Groen",color_blue:"Blauw",color_pink:"Roze",color_orange:"Oranje",color_purple:"Paars",color_grey:"Grijs",editor_note_attribute:"Notitie-attribuut (optioneel)",editor_note_attribute_help:"Lees de notitie uit een attribuut in plaats van de status van de entiteit.",editor_appearance:"Weergave",editor_behaviour:"Gedrag",editor_transition:"Animatie",editor_direction:"Richting",editor_default_side:"Beginnen met",editor_aspect_ratio:"Beeldverhouding",editor_image_fit:"Foto passend maken",editor_duration:"Animatieduur",editor_auto_flip:"Automatisch omslaan elke",editor_auto_flip_help:"0 schakelt automatisch omslaan uit.",editor_hover_flip:"Omslaan bij zweven (desktop)",editor_swipe:"Vegen op de kaart bladert",editor_swipe_help:"Houdt veeggebaren op de kaart weg van de veegnavigatie van het dashboard. Uitschakelen als je liever over de kaart tussen weergaven veegt.",editor_show_updated:"Tonen wanneer de notitie voor het laatst is gewijzigd",editor_show_navigation:"Pijlen en punten tonen bij meerdere foto's",editor_layout:"Meerdere foto's",layout_stack:"Na elkaar (tikken / vegen)",layout_grid:"Naast elkaar als tegels",editor_columns:"Tegels per rij",editor_columns_help:"0 past zoveel tegels naast elkaar als de breedte toelaat.",editor_pages:"Foto's en notities",editor_pages_help:"Maximaal 10 in elke volgorde. Een tik op de kaart toont de volgende; vegen en pijlen werken ook. Een foto met notitie telt als twee.",editor_add_page:"Foto",editor_add_note:"Notitie",editor_add_audio:"Audio",editor_kind_audio:"Audio",editor_audio:"Audio",editor_audio_help:"Neem een memo op, upload een audiobestand of voer een URL of media-source-id in. Opnames worden in de mediamap bewaard.",editor_audio_url:"Audio-URL",editor_audio_entity:"Audio-entiteit (optioneel)",editor_audio_entity_help:"Een input_text/text-entiteit met het audio-adres. De kaart krijgt dan een opnameknop die nieuwe memo's daarin opslaat.",editor_record:"Opnemen",editor_stop:"Stoppen",editor_upload_audio:"Audiobestand uploaden",editor_show_record:"Opnameknop bij audio uit een input_text",editor_remove_page:"Verwijderen",editor_page_label:"Foto {index}",editor_kind_image:"Foto",editor_kind_note:"Notitie",editor_kind_both:"Foto + notitie",editor_max_slides:"De kaart bevat maximaal 10 foto's en notities.",editor_page_title:"Titel voor deze foto (optioneel)",editor_page_title_help:"Valt terug op de kaarttitel.",editor_move_left:"Naar links",editor_move_right:"Naar rechts",editor_upload_settings:"Waar uploads worden opgeslagen",editor_upload_target:"Opslag",editor_upload_target_help:"De afbeeldingsopslag van Home Assistant bewaart bestanden in /config/image en serveert ze op id. De mediamap bewaart ze als gewone bestanden onder /media, zichtbaar in de mediabrowser en in back-ups.",editor_upload_folder:"Map in /media",editor_upload_folder_help:"Wordt bij de eerste upload aangemaakt. Leeg laten voor het hoogste niveau.",editor_upload_max_size:"Foto's verkleinen tot",editor_upload_max_size_help:"Langste zijde in pixels vóór het uploaden. 0 behoudt de originele grootte.",editor_upload_crop:"Uploads bijsnijden naar de beeldverhouding van de kaart",editor_preview:"Voorbeeld",editor_preview_help:"Tik op het voorbeeld of de knop om de animatie te zien.",editor_play:"Animatie afspelen",editor_import:"Importeren uit een mediamap",editor_import_help:"Voegt elke foto in een map onder /media toe als pagina, tot de limiet van 10.",editor_import_button:"Importeren",editor_import_done:"{count} foto's toegevoegd.",editor_import_none:"Geen foto's gevonden in {folder}.",editor_import_failed:"Import mislukt",editor_drag_hint:"Sleep om te sorteren",editor_ken_burns:"Langzaam zoomen op foto's (Ken Burns)",editor_show_camera:"Cameraknop bij foto's uit een input_text",editor_show_camera_help:"Als een foto uit een input_text- of text-entiteit komt, maakt of kiest een cameraknop op de kaart een nieuwe foto en slaat het adres op in de entiteit.",editor_image_entity_help:"Gebruik de afbeelding van een image-, camera- of person-entiteit, of een input_text/text-entiteit met een foto-adres.",editor_markers:"Markeringen op de foto",editor_markers_help:"Klik op het voorbeeld om een pin te plaatsen. Selecteer een pin in de lijst om hem met een volgende klik te verplaatsen.",editor_marker_label:"Label",editor_marker_icon:"Pictogram (optioneel)",editor_marker_entity:"Entiteit (optioneel)",editor_marker_remove:"Pin verwijderen",editor_marker_none:"Nog geen pins.",upload_target_image:"Afbeeldingsopslag van Home Assistant (/config/image)",upload_target_media:"Mediamap (/media/…)",editor_upload_forbidden:"Alleen beheerders kunnen naar de mediamap uploaden",editor_hold_action:"Actie bij lang indrukken",editor_double_tap_action:"Actie bij dubbeltikken",editor_actions_help:"Tikken slaat de kaart om. Lang indrukken en dubbeltikken kunnen meer info openen, navigeren, een URL openen, een entiteit schakelen of een actie uitvoeren.",editor_show_hint:"Omslaghint tonen",editor_show_title:"Titel tonen",transition_flip:"3D-omslag",transition_fade:"Overvloeien",transition_slide:"Schuiven",transition_cube:"Kubus",transition_none:"Geen",direction_horizontal:"Horizontaal",direction_vertical:"Verticaal",side_image:"Foto",side_note:"Notitie",fit_cover:"Vullen (bijsnijden)",fit_contain:"Passend (randen)",ratio_auto:"Natuurlijke fotogrootte",todoDetails:"Details",todoEdit:"Item bewerken",todoDelete:"Item verwijderen",todoOverdue:"Achterstallig",todoDeleted:"“{title}” verwijderd",todoClear:"Wissen",todoClearHelp:"Afgevinkte items verwijderen",todoCleared:"{count} afgevinkte items verwijderd",todoDue:"Vervalt",todoDueTime:"Tijd",undo:"Ongedaan maken",todoMove:"Item verplaatsen",todoTitle:"Titel",history:"Geschiedenis",expand:"Vergroten",close:"Sluiten",historyEmpty:"Geen wijzigingen in de afgelopen 30 dagen.",historyLoading:"Laden…",historyUnknownUser:"Automatisering of systeem",fmtBold:"Vet",fmtItalic:"Cursief",fmtHeading:"Kop",fmtList:"Lijst",fmtChecklist:"Checklist",fmtLink:"Link",fmtPreview:"Voorbeeld",fmtPlaceholder:"tekst",fmtLinkPlaceholder:"linktekst",editor_show_expand:"Vergroot-knop en lang indrukken openen pagina's in een pop-up",editor_show_expand_help:"De knop verschijnt wanneer een pagina niet in de kaart past. Lang indrukken doet hetzelfde, tenzij een hold-actie is ingesteld.",editor_show_history:"Geschiedenis-knop bij notities uit entiteiten",editor_show_history_help:"Toont de laatste wijzigingen van de notitie met tijd en persoon uit het logboek van Home Assistant.",editor_text_color:"Tekstkleur",text_color_auto:"Automatisch (contrast met de paginakleur)",text_color_light:"Licht",text_color_dark:"Donker",editor_note_editor:"Notitietekst",editor_note_editor_help:"Gewone tekst werkt zonder meer. De knoppen voegen opmaak toe; het voorbeeld laat zien hoe de notitie eruit komt te zien.",editor_auto_advance:"Volgende foto elke",editor_auto_advance_help:"0 schakelt de diavoorstelling uit.",editor_qr:"QR-code (optioneel)",editor_qr_help:"Een link, een wifi-string zoals WIFI:T:WPA;S:naam;P:wachtwoord;; of willekeurige tekst. De code staat op de pagina boven de notitietekst.",editor_qr_entity:"QR-code uit een entiteit (optioneel)",editor_sticky_color:"Papierkleur van plaknotities",editor_sticky_color_help:"Voorinstellingen schakelen in donkere thema's naar een donkerdere tint. Elke CSS-kleur werkt ook.",sticky_color_default:"Standaard (geel)",qrInvalid:"Deze tekst is te lang voor een QR-code.",countdownInvalid:"Geen datum om naartoe af te tellen.",countdownToday:"Vandaag",countdownNow:"Nu",countdownUntil:"tot {date}",countdownSince:"sinds {date}",calendarMissing:"Agenda {entity} niet gevonden",calendarError:"De agenda kon niet worden geladen",calendarEmpty:"Geen afspraken in de komende {count} dagen",calendarAllDay:"Hele dag",calendarUntil:"tot {time}",todoSuggestions:"Suggesties",todoSuggest:"“{title}” toevoegen",editor_calendar_entity:"Agenda's (optioneel)",editor_calendar_entity_help:"Toont de komende afspraken van een of meer agenda-entiteiten op de pagina, per dag.",editor_calendar_days:"Dagen vooruit",editor_countdown:"Aftellen tot (optioneel)",editor_countdown_help:"Toont groot de dagen tot deze datum, en daarna de dagen sindsdien. Een tijd kan in YAML worden toegevoegd (2026-12-24 18:00).",editor_countdown_entity:"Aftellen tot de datum van een entiteit (optioneel)",editor_countdown_entity_help:"Een input_datetime, een tijdstempelsensor of een entiteit waarvan de status een datum is.",editor_countdown_repeat:"Herhalen",countdown_repeat_none:"Eenmalig",countdown_repeat_yearly:"Elk jaar (verjaardagen, feestdagen)",editor_todo_suggestions:"Snel toevoegen (optioneel)",editor_todo_suggestions_help:"Items gescheiden door komma's, als knoppen onder de lijst, zoals Melk, Brood, Eieren. Wat al op de lijst staat, wordt verborgen.",editor_visible_weekdays:"… op deze dagen",editor_visible_after:"… vanaf",editor_visible_before:"… tot",weekday_mon:"Maandag",weekday_tue:"Dinsdag",weekday_wed:"Woensdag",weekday_thu:"Donderdag",weekday_fri:"Vrijdag",weekday_sat:"Zaterdag",weekday_sun:"Zondag",editor_section_dates:"Agenda en aftellen"},bo={editor_templates:"Commencer avec un modèle",editor_templates_help:"Ajoutez une page prête à l'emploi sans remplacer le contenu existant. Choisissez votre entité pour les listes partagées et les notes modifiables.",editor_template_type:"Modèle",editor_template_entity:"Entité",editor_template_choose:"Choisir une entité",editor_template_add:"Ajouter la page du modèle",editor_template_shopping:"Liste de courses",editor_template_family:"Note familiale",editor_template_maintenance:"Note d'entretien",editor_template_maintenance_note:`## Entretien

**Dernier entretien :** ajouter une date

**Prochain entretien :** ajouter une date

Ajoutez ici le modèle, les pièces ou les instructions.`,editor_template_missing_todo:"Aucune liste de tâches trouvée. Ajoutez une liste Local To-do dans Paramètres > Appareils et services, puis choisissez son entité ici.",editor_template_missing_text:"Aucune entité texte trouvée. Créez une entrée texte dans Paramètres > Appareils et services > Entrées, puis choisissez-la ici.",editor_setup:"Conseils de configuration",editor_setup_missing:"Entité {entity} introuvable. Choisissez une entité existante ou créez d'abord l'entrée ou la liste de tâches.",editor_setup_unavailable:"L'entité {entity} est indisponible ou sans état connu. Vérifiez son intégration dans Home Assistant.",editor_setup_readonly:"Cette note est en lecture seule. La modification sur la carte nécessite une entité input_text ou text sans attribut de note.",editor_setup_attribute:"Attribut {attribute} introuvable sur {entity}. Vérifiez son nom dans Outils de développement > États.",editor_setup_checklist:"Les cases des notes YAML sont en lecture seule. Utilisez une liste de tâches ou une entité texte modifiable pour enregistrer les coches sur tous les appareils.",editor_setup_length:"Cette entité texte accepte au maximum {count} caractères. Utilisez les détails des tâches pour les notes plus longues.",editor_note_entity:"Entité note (facultatif)",editor_note_entity_help:"Lit et modifie la note depuis une entité input_text ou text. La note peut alors être changée sur la carte elle-même.",note:"Note",photo:"Photo",tapToFlip:"Touchez pour retourner",showNote:"Afficher la note",showPhoto:"Afficher la photo",editNote:"Modifier la note",save:"Enregistrer",cancel:"Annuler",saving:"Enregistrement…",saveFailed:"Échec de l'enregistrement",noImage:"Pas encore de photo",noImageHelp:"Ouvrez l'éditeur de carte pour téléverser ou choisir une photo.",noNote:"Pas encore de note",noNoteHelp:"Ajoutez une note dans l'éditeur de carte ou liez une entité texte.",entityMissing:"Entité {entity} introuvable",imageError:"La photo n'a pas pu être chargée",charsLeft:"{count} caractères restants",todoAdd:"Ajouter un élément",todoEmpty:"Rien à faire",todoEmptyHelp:"Ajoutez des éléments ici ou dans la vue Tâches de Home Assistant.",todoDone:"Terminé",todoMissing:"Liste de tâches {entity} introuvable",updated:"Mis à jour {time}",expired:"Expiré",expiresOn:"Jusqu'au {date}",templateError:"Erreur de modèle",takePhoto:"Prendre une photo",audio:"Audio",showAudio:"Lire l'audio",play:"Lecture",pause:"Pause",record:"Enregistrer un mémo",stopRecording:"Arrêter l'enregistrement",recording:"Enregistrement… {seconds}s",noAudio:"Pas encore d'enregistrement",noAudioHelp:"Enregistrez un mémo ou ajoutez un fichier audio dans l'éditeur de carte.",audioError:"L'enregistrement n'a pas pu être chargé",micDenied:"L'accès au micro a été refusé",micUnsupported:"L'enregistrement n'est pas pris en charge par ce navigateur",uploading:"Téléversement…",uploadFailed:"Échec du téléversement",uploadTooLarge:"Le fichier est trop volumineux",uploadForbidden:"Seuls les administrateurs peuvent téléverser dans le dossier média",page:"Photo {index} sur {total}",slide:"Page {index} sur {total}",nextPicture:"Photo suivante",previousPicture:"Photo précédente",confirm:"Êtes-vous sûr ?",editor_title:"Titre",editor_title_help:"Affiché sur la photo et au-dessus de la note. Facultatif.",editor_image:"URL de la photo",editor_image_help:"Téléversez une photo ou saisissez une URL, un chemin /local/ ou un identifiant media-source.",editor_image_entity:"Entité photo (facultatif)",editor_note_source:"Note depuis une entité",editor_upload:"Téléverser une photo",editor_clear:"Retirer",editor_uploading:"Téléversement…",editor_upload_done:"Téléversé. Home Assistant conserve la photo.",editor_upload_failed:"Échec du téléversement",editor_upload_too_large:"Le fichier est trop volumineux",editor_note:"Note",editor_note_help:"Markdown, listes à cocher (- [ ] élément) et modèles ({{ states('sensor.x') }}) sont pris en charge. Ignoré si une entité note est définie.",editor_expires:"Valable jusqu'au (facultatif)",editor_expires_help:"Ensuite la page est estompée ou masquée, voir « Pages expirées » dans Apparence.",editor_starts:"Afficher à partir du (facultatif)",editor_starts_help:"La page reste masquée jusqu'à ce jour.",editor_color:"Couleur de la page (facultatif)",editor_note_style:"Aspect des pages de notes",note_style_plain:"Carte simple",note_style_sticky:"Pense-bête",editor_expired_slides:"Pages expirées",expired_dim:"Estomper et marquer",expired_hide:"Masquer",editor_checklist:"Listes à cocher interactives",editor_checklist_help:"Les lignes « - [ ] élément » deviennent des cases. Les coches sont enregistrées pour les notes issues d'une entité input_text ou text ; ailleurs elles sont en lecture seule. Pour une vraie liste, utilisez une liste de tâches.",editor_todo_entity:"Liste de tâches (facultatif)",editor_todo_entity_help:"Affiche une liste todo.* comme liste à cocher. Les coches et les nouveaux éléments vont directement dans la liste. Créez des listes sous Paramètres → Appareils et services → Liste de tâches locale.",editor_todo_add:"Ajouter des éléments sur la carte",editor_todo_show_completed:"Afficher les éléments terminés",editor_todo_sort:"Ordre des éléments à faire",todo_sort_manual:"Ordre de la liste",todo_sort_due:"Par échéance",editor_section_picture:"Photo",editor_section_note:"Note",editor_section_audio:"Audio",editor_section_display:"Affichage",editor_section_visibility:"Visibilité",editor_visible_entity:"Afficher cette page seulement si",editor_visible_state:"… a l'état",editor_visible_help:"Laissez l'état vide pour afficher la page dès que l'entité est disponible. Plusieurs conditions et des attributs sont possibles en YAML. Les jours et heures fonctionnent avec ou sans entité : du lundi au vendredi de 06:30 à 09:00 affiche la page les matins de semaine ; de 22:00 à 06:00 passe minuit.",editor_section_page_actions:"Actions pour cette page",editor_page_actions_help:"Remplace les actions de la carte pour l'appui long et le double appui sur cette page.",editor_section_navigation:"Navigation et minuterie",editor_section_notes:"Notes et listes de tâches",editor_section_actions:"Actions",editor_checklist_writeback:"Enregistrer les coches dans l'entité",color_none:"Couleur de la carte",color_yellow:"Jaune",color_green:"Vert",color_blue:"Bleu",color_pink:"Rose",color_orange:"Orange",color_purple:"Violet",color_grey:"Gris",editor_note_attribute:"Attribut de la note (facultatif)",editor_note_attribute_help:"Lit la note dans un attribut plutôt que dans l'état de l'entité.",editor_appearance:"Apparence",editor_behaviour:"Comportement",editor_transition:"Animation",editor_direction:"Direction",editor_default_side:"Commencer par",editor_aspect_ratio:"Format",editor_image_fit:"Ajustement de la photo",editor_duration:"Durée de l'animation",editor_auto_flip:"Retourner automatiquement toutes les",editor_auto_flip_help:"0 désactive le retournement automatique.",editor_hover_flip:"Retourner au survol (ordinateur)",editor_swipe:"Le balayage sur la carte tourne les pages",editor_swipe_help:"Garde les balayages sur la carte à l'écart de la navigation par balayage du tableau de bord. Désactivez si vous préférez changer de vue en balayant la carte.",editor_show_updated:"Afficher la date de dernière modification de la note",editor_show_navigation:"Afficher flèches et points pour plusieurs photos",editor_layout:"Plusieurs photos",layout_stack:"L'une après l'autre (appui / balayage)",layout_grid:"Côte à côte en tuiles",editor_columns:"Tuiles par ligne",editor_columns_help:"0 place autant de tuiles que la largeur le permet.",editor_pages:"Photos et notes",editor_pages_help:"Jusqu'à 10 dans n'importe quel ordre. Un appui sur la carte affiche la suivante ; balayage et flèches fonctionnent aussi. Une photo avec note compte pour deux.",editor_add_page:"Photo",editor_add_note:"Note",editor_add_audio:"Audio",editor_kind_audio:"Audio",editor_audio:"Audio",editor_audio_help:"Enregistrez un mémo, téléversez un fichier audio ou saisissez une URL ou un identifiant media-source. Les enregistrements sont stockés dans le dossier média.",editor_audio_url:"URL audio",editor_audio_entity:"Entité audio (facultatif)",editor_audio_entity_help:"Une entité input_text / text contenant l'adresse audio. La carte reçoit alors un bouton d'enregistrement qui y stocke les nouveaux mémos.",editor_record:"Enregistrer",editor_stop:"Arrêter",editor_upload_audio:"Téléverser un fichier audio",editor_show_record:"Bouton d'enregistrement pour l'audio issu d'un input_text",editor_remove_page:"Retirer",editor_page_label:"Photo {index}",editor_kind_image:"Photo",editor_kind_note:"Note",editor_kind_both:"Photo + note",editor_max_slides:"La carte contient au plus 10 photos et notes.",editor_page_title:"Titre de cette photo (facultatif)",editor_page_title_help:"Sinon le titre de la carte est utilisé.",editor_move_left:"Vers la gauche",editor_move_right:"Vers la droite",editor_upload_settings:"Où stocker les téléversements",editor_upload_target:"Stockage",editor_upload_target_help:"Le stockage d'images de Home Assistant conserve les fichiers dans /config/image et les sert par identifiant. Le dossier média les conserve comme fichiers ordinaires sous /media, visibles dans le navigateur de médias et dans les sauvegardes.",editor_upload_folder:"Dossier dans /media",editor_upload_folder_help:"Créé au premier téléversement. Laissez vide pour la racine.",editor_upload_max_size:"Réduire les photos à",editor_upload_max_size_help:"Plus grand côté en pixels avant téléversement. 0 conserve la taille d'origine.",editor_upload_crop:"Rogner les téléversements au format de la carte",editor_preview:"Aperçu",editor_preview_help:"Touchez l'aperçu ou le bouton pour voir l'animation.",editor_play:"Lancer l'animation",editor_import:"Importer depuis un dossier média",editor_import_help:"Ajoute chaque photo d'un dossier sous /media comme page, jusqu'à la limite de 10.",editor_import_button:"Importer",editor_import_done:"{count} photos ajoutées.",editor_import_none:"Aucune photo trouvée dans {folder}.",editor_import_failed:"Échec de l'import",editor_drag_hint:"Glissez pour réordonner",editor_ken_burns:"Zoom lent sur les photos (Ken Burns)",editor_show_camera:"Bouton caméra pour les photos issues d'un input_text",editor_show_camera_help:"Quand une photo vient d'une entité input_text ou text, un bouton caméra sur la carte prend ou choisit une nouvelle photo et enregistre son adresse dans l'entité.",editor_image_entity_help:"Utilise l'image d'une entité image, camera ou person, ou d'une entité input_text / text contenant l'adresse d'une photo.",editor_markers:"Repères sur la photo",editor_markers_help:"Cliquez sur l'aperçu pour ajouter une épingle. Sélectionnez une épingle dans la liste pour la déplacer d'un autre clic.",editor_marker_label:"Libellé",editor_marker_icon:"Icône (facultatif)",editor_marker_entity:"Entité (facultatif)",editor_marker_remove:"Retirer l'épingle",editor_marker_none:"Pas encore d'épingle.",upload_target_image:"Stockage d'images de Home Assistant (/config/image)",upload_target_media:"Dossier média (/media/…)",editor_upload_forbidden:"Seuls les administrateurs peuvent téléverser dans le dossier média",editor_hold_action:"Action à l'appui long",editor_double_tap_action:"Action au double appui",editor_actions_help:"Un appui retourne la carte. L'appui long et le double appui peuvent ouvrir plus d'infos, naviguer, ouvrir une URL, basculer une entité ou exécuter une action.",editor_show_hint:"Afficher l'indice de retournement",editor_show_title:"Afficher le titre",transition_flip:"Retournement 3D",transition_fade:"Fondu",transition_slide:"Glissement",transition_cube:"Cube",transition_none:"Aucune",direction_horizontal:"Horizontal",direction_vertical:"Vertical",side_image:"Photo",side_note:"Note",fit_cover:"Remplir (rogner)",fit_contain:"Ajuster (bandes)",ratio_auto:"Taille naturelle de la photo",todoDetails:"Détails",todoEdit:"Modifier l'élément",todoDelete:"Supprimer l'élément",todoOverdue:"En retard",todoDeleted:"« {title} » supprimé",todoClear:"Effacer",todoClearHelp:"Supprimer les éléments terminés",todoCleared:"{count} éléments terminés supprimés",todoDue:"Échéance",todoDueTime:"Heure",undo:"Annuler",todoMove:"Déplacer l'élément",todoTitle:"Titre",history:"Historique",expand:"Agrandir",close:"Fermer",historyEmpty:"Aucune modification au cours des 30 derniers jours.",historyLoading:"Chargement…",historyUnknownUser:"Automatisation ou système",fmtBold:"Gras",fmtItalic:"Italique",fmtHeading:"Titre",fmtList:"Liste",fmtChecklist:"Liste de contrôle",fmtLink:"Lien",fmtPreview:"Aperçu",fmtPlaceholder:"texte",fmtLinkPlaceholder:"texte du lien",editor_show_expand:"Le bouton Agrandir et l'appui long ouvrent les pages dans une fenêtre",editor_show_expand_help:"Le bouton apparaît lorsqu'une page ne tient pas dans la carte. Un appui long fait de même, sauf si une action d'appui long est définie.",editor_show_history:"Bouton Historique sur les notes issues d'entités",editor_show_history_help:"Affiche les dernières modifications de la note avec l'heure et la personne, d'après le journal de Home Assistant.",editor_text_color:"Couleur du texte",text_color_auto:"Automatique (contraste avec la couleur de la page)",text_color_light:"Clair",text_color_dark:"Sombre",editor_note_editor:"Texte de la note",editor_note_editor_help:"Le texte brut fonctionne tel quel. Les boutons ajoutent la mise en forme ; l'aperçu montre le rendu de la note.",editor_auto_advance:"Image suivante toutes les",editor_auto_advance_help:"0 désactive le diaporama.",editor_qr:"Code QR (facultatif)",editor_qr_help:"Un lien, une chaîne Wi-Fi comme WIFI:T:WPA;S:nom;P:motdepasse;; ou n'importe quel texte. Le code s'affiche sur la page au-dessus du texte de la note.",editor_qr_entity:"Code QR depuis une entité (facultatif)",editor_sticky_color:"Couleur du papier des notes adhésives",editor_sticky_color_help:"Les préréglages passent à une teinte plus sombre dans les thèmes sombres. Toute couleur CSS fonctionne aussi.",sticky_color_default:"Par défaut (jaune)",qrInvalid:"Ce texte est trop long pour un code QR.",countdownInvalid:"Aucune date pour le compte à rebours.",countdownToday:"Aujourd'hui",countdownNow:"Maintenant",countdownUntil:"jusqu'au {date}",countdownSince:"depuis le {date}",calendarMissing:"Calendrier {entity} introuvable",calendarError:"Le calendrier n'a pas pu être chargé",calendarEmpty:"Aucun événement dans les {count} prochains jours",calendarAllDay:"Toute la journée",calendarUntil:"jusqu'à {time}",todoSuggestions:"Suggestions",todoSuggest:"Ajouter « {title} »",editor_calendar_entity:"Calendriers (facultatif)",editor_calendar_entity_help:"Affiche les prochains événements d'un ou de plusieurs calendriers sur la page, groupés par jour.",editor_calendar_days:"Jours à venir",editor_countdown:"Compte à rebours jusqu'au (facultatif)",editor_countdown_help:"Affiche en grand les jours restants jusqu'à cette date, puis les jours écoulés. Une heure peut être ajoutée en YAML (2026-12-24 18:00).",editor_countdown_entity:"Compte à rebours vers la date d'une entité (facultatif)",editor_countdown_entity_help:"Un input_datetime, un capteur d'horodatage ou toute entité dont l'état est une date.",editor_countdown_repeat:"Répéter",countdown_repeat_none:"Une fois",countdown_repeat_yearly:"Chaque année (anniversaires, fêtes)",editor_todo_suggestions:"Suggestions d'ajout rapide (facultatif)",editor_todo_suggestions_help:"Éléments séparés par des virgules, proposés comme boutons sous la liste, par exemple Lait, Pain, Œufs. Ceux déjà sur la liste sont masqués.",editor_visible_weekdays:"… ces jours-là",editor_visible_after:"… à partir de",editor_visible_before:"… jusqu'à",weekday_mon:"Lundi",weekday_tue:"Mardi",weekday_wed:"Mercredi",weekday_thu:"Jeudi",weekday_fri:"Vendredi",weekday_sat:"Samedi",weekday_sun:"Dimanche",editor_section_dates:"Calendrier et compte à rebours"},yo={editor_templates:"Empezar con una plantilla",editor_templates_help:"Añade una página preparada sin reemplazar el contenido existente. Elige tu entidad para listas compartidas y notas editables.",editor_template_type:"Plantilla",editor_template_entity:"Entidad",editor_template_choose:"Elige una entidad",editor_template_add:"Añadir página de plantilla",editor_template_shopping:"Lista de la compra",editor_template_family:"Nota familiar",editor_template_maintenance:"Nota de mantenimiento",editor_template_maintenance_note:`## Mantenimiento

**Último mantenimiento:** añade una fecha

**Próximo mantenimiento:** añade una fecha

Añade aquí el modelo, las piezas o las instrucciones.`,editor_template_missing_todo:"No se encontró ninguna lista de tareas. Añade una lista Local To-do en Ajustes > Dispositivos y servicios y elige aquí su entidad.",editor_template_missing_text:"No se encontró ninguna entidad de texto. Crea un ayudante de texto en Ajustes > Dispositivos y servicios > Ayudantes y selecciónalo aquí.",editor_setup:"Consejos de configuración",editor_setup_missing:"No se encontró la entidad {entity}. Elige una entidad existente o crea primero el ayudante o la lista de tareas.",editor_setup_unavailable:"La entidad {entity} no está disponible o no tiene un estado conocido. Comprueba su integración en Home Assistant.",editor_setup_readonly:"Esta nota es de solo lectura. Editarla en la tarjeta requiere una entidad input_text o text sin atributo de nota.",editor_setup_attribute:"No se encontró el atributo {attribute} en {entity}. Comprueba su nombre en Herramientas para desarrolladores > Estados.",editor_setup_checklist:"Las casillas de las notas YAML son de solo lectura. Usa una lista de tareas o una entidad de texto editable para guardar las marcas en todos los dispositivos.",editor_setup_length:"Esta entidad de texto admite como máximo {count} caracteres. Usa los detalles de las tareas para notas más largas.",editor_note_entity:"Entidad de nota (opcional)",editor_note_entity_help:"Lee y edita la nota desde una entidad input_text o text. La nota se puede cambiar entonces en la propia tarjeta.",note:"Nota",photo:"Foto",tapToFlip:"Toca para girar",showNote:"Mostrar nota",showPhoto:"Mostrar foto",editNote:"Editar nota",save:"Guardar",cancel:"Cancelar",saving:"Guardando…",saveFailed:"No se pudo guardar",noImage:"Aún no hay foto",noImageHelp:"Abre el editor de la tarjeta para subir o elegir una foto.",noNote:"Aún no hay nota",noNoteHelp:"Añade una nota en el editor de la tarjeta o vincula una entidad de texto.",entityMissing:"Entidad {entity} no encontrada",imageError:"No se pudo cargar la foto",charsLeft:"Quedan {count} caracteres",todoAdd:"Añadir elemento",todoEmpty:"Nada pendiente",todoEmptyHelp:"Añade elementos aquí o en la vista de tareas de Home Assistant.",todoDone:"Hecho",todoMissing:"Lista de tareas {entity} no encontrada",updated:"Actualizado {time}",expired:"Caducado",expiresOn:"Hasta el {date}",templateError:"Error de plantilla",takePhoto:"Hacer una foto",audio:"Audio",showAudio:"Reproducir audio",play:"Reproducir",pause:"Pausa",record:"Grabar una nota de voz",stopRecording:"Detener la grabación",recording:"Grabando… {seconds}s",noAudio:"Aún no hay grabación",noAudioHelp:"Graba una nota de voz o añade un archivo de audio en el editor de la tarjeta.",audioError:"No se pudo cargar la grabación",micDenied:"Se denegó el acceso al micrófono",micUnsupported:"Este navegador no admite grabar",uploading:"Subiendo…",uploadFailed:"Error al subir",uploadTooLarge:"El archivo es demasiado grande",uploadForbidden:"Solo los administradores pueden subir a la carpeta de medios",page:"Foto {index} de {total}",slide:"Página {index} de {total}",nextPicture:"Foto siguiente",previousPicture:"Foto anterior",confirm:"¿Seguro?",editor_title:"Título",editor_title_help:"Se muestra sobre la foto y encima de la nota. Opcional.",editor_image:"URL de la foto",editor_image_help:"Sube una foto o escribe una URL, una ruta /local/ o un id de media-source.",editor_image_entity:"Entidad de foto (opcional)",editor_note_source:"Nota desde una entidad",editor_upload:"Subir foto",editor_clear:"Quitar",editor_uploading:"Subiendo…",editor_upload_done:"Subida. Home Assistant guarda la foto.",editor_upload_failed:"Error al subir",editor_upload_too_large:"El archivo es demasiado grande",editor_note:"Nota",editor_note_help:"Se admiten Markdown, listas de verificación (- [ ] elemento) y plantillas ({{ states('sensor.x') }}). Se ignora si hay una entidad de nota.",editor_expires:"Válido hasta (opcional)",editor_expires_help:"Después la página se atenúa u oculta, ver «Páginas caducadas» en Apariencia.",editor_starts:"Mostrar desde (opcional)",editor_starts_help:"La página permanece oculta hasta ese día.",editor_color:"Color de la página (opcional)",editor_note_style:"Aspecto de las páginas de notas",note_style_plain:"Tarjeta sencilla",note_style_sticky:"Nota adhesiva",editor_expired_slides:"Páginas caducadas",expired_dim:"Atenuar y marcar",expired_hide:"Ocultar",editor_checklist:"Listas de verificación interactivas",editor_checklist_help:"Las líneas «- [ ] elemento» se convierten en casillas. Las marcas se guardan en notas de una entidad input_text o text; en otras notas son solo lectura. Para una lista real usa una lista de tareas.",editor_todo_entity:"Lista de tareas (opcional)",editor_todo_entity_help:"Muestra una lista todo.* como lista de verificación. Las marcas y los nuevos elementos van directamente a la lista. Crea listas en Ajustes → Dispositivos y servicios → Lista de tareas local.",editor_todo_add:"Añadir elementos en la tarjeta",editor_todo_show_completed:"Mostrar elementos completados",editor_todo_sort:"Orden de los elementos pendientes",todo_sort_manual:"Orden de la lista",todo_sort_due:"Por fecha de vencimiento",editor_section_picture:"Foto",editor_section_note:"Nota",editor_section_audio:"Audio",editor_section_display:"Presentación",editor_section_visibility:"Visibilidad",editor_visible_entity:"Mostrar esta página solo si",editor_visible_state:"… tiene el estado",editor_visible_help:"Deja el estado vacío para mostrar la página siempre que la entidad esté disponible. Varias condiciones y atributos se definen en YAML. Los días y horas funcionan con o sin entidad: de lunes a viernes desde las 06:30 hasta las 09:00 muestra la página las mañanas laborables; de 22:00 a 06:00 pasa la medianoche.",editor_section_page_actions:"Acciones de esta página",editor_page_actions_help:"Sustituye las acciones de la tarjeta para pulsación larga y doble toque en esta página.",editor_section_navigation:"Navegación y tiempo",editor_section_notes:"Notas y listas de tareas",editor_section_actions:"Acciones",editor_checklist_writeback:"Guardar las marcas en la entidad",color_none:"Color de la tarjeta",color_yellow:"Amarillo",color_green:"Verde",color_blue:"Azul",color_pink:"Rosa",color_orange:"Naranja",color_purple:"Morado",color_grey:"Gris",editor_note_attribute:"Atributo de la nota (opcional)",editor_note_attribute_help:"Lee la nota de un atributo en lugar del estado de la entidad.",editor_appearance:"Apariencia",editor_behaviour:"Comportamiento",editor_transition:"Animación",editor_direction:"Dirección",editor_default_side:"Empezar con",editor_aspect_ratio:"Relación de aspecto",editor_image_fit:"Ajuste de la foto",editor_duration:"Duración de la animación",editor_auto_flip:"Girar automáticamente cada",editor_auto_flip_help:"0 desactiva el giro automático.",editor_hover_flip:"Girar al pasar el ratón (escritorio)",editor_swipe:"Deslizar en la tarjeta pasa de página",editor_swipe_help:"Mantiene los deslizamientos en la tarjeta fuera de la navegación por deslizamiento del panel. Desactívalo si prefieres cambiar de vista deslizando sobre la tarjeta.",editor_show_updated:"Mostrar cuándo se cambió la nota por última vez",editor_show_navigation:"Mostrar flechas y puntos con varias fotos",editor_layout:"Varias fotos",layout_stack:"Una tras otra (tocar / deslizar)",layout_grid:"Lado a lado como mosaicos",editor_columns:"Mosaicos por fila",editor_columns_help:"0 coloca tantos mosaicos como permita el ancho.",editor_pages:"Fotos y notas",editor_pages_help:"Hasta 10 en cualquier orden. Un toque en la tarjeta muestra la siguiente; deslizar y las flechas también funcionan. Una foto con nota cuenta como dos.",editor_add_page:"Foto",editor_add_note:"Nota",editor_add_audio:"Audio",editor_kind_audio:"Audio",editor_audio:"Audio",editor_audio_help:"Graba una nota de voz, sube un archivo de audio o escribe una URL o un id de media-source. Las grabaciones se guardan en la carpeta de medios.",editor_audio_url:"URL de audio",editor_audio_entity:"Entidad de audio (opcional)",editor_audio_entity_help:"Una entidad input_text / text con la dirección del audio. La tarjeta muestra entonces un botón de grabación que guarda ahí las nuevas notas de voz.",editor_record:"Grabar",editor_stop:"Detener",editor_upload_audio:"Subir archivo de audio",editor_show_record:"Botón de grabación para audio de un input_text",editor_remove_page:"Quitar",editor_page_label:"Foto {index}",editor_kind_image:"Foto",editor_kind_note:"Nota",editor_kind_both:"Foto + nota",editor_max_slides:"La tarjeta admite como máximo 10 fotos y notas.",editor_page_title:"Título de esta foto (opcional)",editor_page_title_help:"Si no, se usa el título de la tarjeta.",editor_move_left:"Mover a la izquierda",editor_move_right:"Mover a la derecha",editor_upload_settings:"Dónde se guardan las subidas",editor_upload_target:"Almacenamiento",editor_upload_target_help:"El almacén de imágenes de Home Assistant guarda los archivos en /config/image y los sirve por id. La carpeta de medios los guarda como archivos normales en /media, visibles en el explorador de medios y en las copias de seguridad.",editor_upload_folder:"Carpeta en /media",editor_upload_folder_help:"Se crea en la primera subida. Déjalo vacío para el nivel superior.",editor_upload_max_size:"Reducir las fotos a",editor_upload_max_size_help:"Lado más largo en píxeles antes de subir. 0 mantiene el tamaño original.",editor_upload_crop:"Recortar las subidas a la relación de aspecto de la tarjeta",editor_preview:"Vista previa",editor_preview_help:"Toca la vista previa o el botón para ver la animación.",editor_play:"Reproducir animación",editor_import:"Importar desde una carpeta de medios",editor_import_help:"Añade cada foto de una carpeta bajo /media como página, hasta el límite de 10.",editor_import_button:"Importar",editor_import_done:"{count} fotos añadidas.",editor_import_none:"No se encontraron fotos en {folder}.",editor_import_failed:"Error al importar",editor_drag_hint:"Arrastra para reordenar",editor_ken_burns:"Zoom lento en las fotos (Ken Burns)",editor_show_camera:"Botón de cámara en fotos de un input_text",editor_show_camera_help:"Cuando una foto viene de una entidad input_text o text, un botón de cámara en la tarjeta hace o elige una foto nueva y guarda su dirección en la entidad.",editor_image_entity_help:"Usa la imagen de una entidad image, camera o person, o de una entidad input_text / text que contenga la dirección de una foto.",editor_markers:"Marcadores en la foto",editor_markers_help:"Haz clic en la vista previa para añadir un pin. Selecciona un pin en la lista para moverlo con otro clic.",editor_marker_label:"Etiqueta",editor_marker_icon:"Icono (opcional)",editor_marker_entity:"Entidad (opcional)",editor_marker_remove:"Quitar pin",editor_marker_none:"Aún no hay pines.",upload_target_image:"Almacén de imágenes de Home Assistant (/config/image)",upload_target_media:"Carpeta de medios (/media/…)",editor_upload_forbidden:"Solo los administradores pueden subir a la carpeta de medios",editor_hold_action:"Acción al mantener pulsado",editor_double_tap_action:"Acción al tocar dos veces",editor_actions_help:"Tocar gira la tarjeta. Mantener pulsado y tocar dos veces pueden abrir más información, navegar, abrir una URL, alternar una entidad o ejecutar una acción.",editor_show_hint:"Mostrar la pista de giro",editor_show_title:"Mostrar título",transition_flip:"Giro 3D",transition_fade:"Fundido",transition_slide:"Deslizar",transition_cube:"Cubo",transition_none:"Ninguna",direction_horizontal:"Horizontal",direction_vertical:"Vertical",side_image:"Foto",side_note:"Nota",fit_cover:"Rellenar (recortar)",fit_contain:"Ajustar (bordes)",ratio_auto:"Tamaño natural de la foto",todoDetails:"Detalles",todoEdit:"Editar elemento",todoDelete:"Eliminar elemento",todoOverdue:"Vencido",todoDeleted:"«{title}» eliminado",todoClear:"Borrar",todoClearHelp:"Eliminar elementos hechos",todoCleared:"{count} elementos hechos eliminados",todoDue:"Vence",todoDueTime:"Hora",undo:"Deshacer",todoMove:"Mover elemento",todoTitle:"Título",history:"Historial",expand:"Ampliar",close:"Cerrar",historyEmpty:"Sin cambios registrados en los últimos 30 días.",historyLoading:"Cargando…",historyUnknownUser:"Automatización o sistema",fmtBold:"Negrita",fmtItalic:"Cursiva",fmtHeading:"Encabezado",fmtList:"Lista",fmtChecklist:"Lista de tareas",fmtLink:"Enlace",fmtPreview:"Vista previa",fmtPlaceholder:"texto",fmtLinkPlaceholder:"texto del enlace",editor_show_expand:"El botón Ampliar y la pulsación larga abren las páginas en una ventana",editor_show_expand_help:"El botón aparece cuando una página no cabe en la tarjeta. Una pulsación larga hace lo mismo, salvo que haya una acción de pulsación larga configurada.",editor_show_history:"Botón de historial en notas de entidades",editor_show_history_help:"Muestra los últimos cambios de la nota con hora y persona, tomados del registro de Home Assistant.",editor_text_color:"Color del texto",text_color_auto:"Automático (contraste con el color de la página)",text_color_light:"Claro",text_color_dark:"Oscuro",editor_note_editor:"Texto de la nota",editor_note_editor_help:"El texto sin formato funciona tal cual. Los botones añaden formato; la vista previa muestra cómo quedará la nota.",editor_auto_advance:"Siguiente imagen cada",editor_auto_advance_help:"0 desactiva la presentación.",editor_qr:"Código QR (opcional)",editor_qr_help:"Un enlace, una cadena Wi-Fi como WIFI:T:WPA;S:nombre;P:contraseña;; o cualquier texto. El código se muestra en la página encima del texto de la nota.",editor_qr_entity:"Código QR desde una entidad (opcional)",editor_sticky_color:"Color del papel de las notas adhesivas",editor_sticky_color_help:"Los ajustes predefinidos cambian a un tono más oscuro en temas oscuros. Cualquier color CSS también funciona.",sticky_color_default:"Predeterminado (amarillo)",qrInvalid:"Este texto es demasiado largo para un código QR.",countdownInvalid:"No hay fecha para la cuenta atrás.",countdownToday:"Hoy",countdownNow:"Ahora",countdownUntil:"hasta el {date}",countdownSince:"desde el {date}",calendarMissing:"Calendario {entity} no encontrado",calendarError:"No se pudo cargar el calendario",calendarEmpty:"No hay eventos en los próximos {count} días",calendarAllDay:"Todo el día",calendarUntil:"hasta las {time}",todoSuggestions:"Sugerencias",todoSuggest:"Añadir «{title}»",editor_calendar_entity:"Calendarios (opcional)",editor_calendar_entity_help:"Muestra los próximos eventos de uno o varios calendarios en la página, agrupados por día.",editor_calendar_days:"Días por delante",editor_countdown:"Cuenta atrás hasta (opcional)",editor_countdown_help:"Muestra en grande los días que faltan hasta esta fecha y, después, los días transcurridos. Se puede añadir una hora en YAML (2026-12-24 18:00).",editor_countdown_entity:"Cuenta atrás hasta la fecha de una entidad (opcional)",editor_countdown_entity_help:"Un input_datetime, un sensor de marca de tiempo o cualquier entidad cuyo estado sea una fecha.",editor_countdown_repeat:"Repetir",countdown_repeat_none:"Una vez",countdown_repeat_yearly:"Cada año (cumpleaños, festivos)",editor_todo_suggestions:"Sugerencias para añadir rápido (opcional)",editor_todo_suggestions_help:"Elementos separados por comas que aparecen como botones bajo la lista, como Leche, Pan, Huevos. Los que ya están en la lista se ocultan.",editor_visible_weekdays:"… estos días",editor_visible_after:"… desde",editor_visible_before:"… hasta",weekday_mon:"Lunes",weekday_tue:"Martes",weekday_wed:"Miércoles",weekday_thu:"Jueves",weekday_fri:"Viernes",weekday_sat:"Sábado",weekday_sun:"Domingo",editor_section_dates:"Calendario y cuenta atrás"},zt={en:Qe,de:go,nl:fo,fr:bo,es:yo};function He(r){let t=(r?.locale?.language||r?.language||navigator.language||"en").toLowerCase().split(/[-_]/)[0];return t in zt?t:"en"}function A(r,e,t){let i=(zt[r]??Qe)[e]??Qe[e]??e;if(t)for(let[n,a]of Object.entries(t))i=i.replace(`{${n}}`,String(a));return i}var Ze=`
:host {
  display: block;
  height: 100%;
  --pinboard-duration: 700ms;
  --pinboard-easing: cubic-bezier(0.4, 0.05, 0.2, 1);
  --pinboard-radius: var(--ha-card-border-radius, 12px);
  --pinboard-note-background: var(--ha-card-background, var(--card-background-color, #fff));
  --pinboard-badge-background: rgba(0, 0, 0, 0.55);
  --pinboard-badge-color: #fff;
  --pinboard-placeholder-background: var(--secondary-background-color, #f2f2f2);
}

ha-card {
  position: relative;
  overflow: hidden;
  height: 100%;
  box-sizing: border-box;
  border-radius: var(--pinboard-radius);
}

.hidden {
  display: none !important;
}

/* ---------- stage & scene ---------- */
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 96px;
  perspective: 1400px;
  overflow: hidden;
  border-radius: var(--pinboard-radius);
  outline: none;
}
.stage.ratio {
  aspect-ratio: var(--pinboard-aspect, 16 / 9);
  container-type: size;
}
.stage.natural {
  height: auto;
  container-type: inline-size;
}
.stage:focus-visible::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 2px var(--primary-color);
  pointer-events: none;
  z-index: 6;
}

.scene {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform var(--pinboard-duration) var(--pinboard-easing);
}
.stage.natural .scene {
  position: relative;
  inset: auto;
}
.scene.editing {
  cursor: default;
}
.scene.no-transition,
.scene.no-transition .face {
  transition: none !important;
}

.face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: var(--pinboard-radius);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  background: var(--pinboard-note-background);
}
.face.hidden-face {
  visibility: hidden;
}
.face.kind-note.tinted .layer-note,
.face.kind-note.custom-text .layer-note {
  color: var(--pinboard-note-text, var(--primary-text-color));
}
.face.tinted .note-header ha-icon,
.face.tinted .icon-button,
.face.tinted .note-meta,
.face.tinted .note-header.no-title .title {
  color: inherit;
  opacity: 0.75;
}
.face.sticky.kind-note {
  --pinboard-note-background: var(--pinboard-sticky-color, #fff3a8);
  --pinboard-note-text: #2b2b2b;
  box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.08);
}
:host([dark]) .face.sticky.kind-note {
  --pinboard-note-background: var(--pinboard-sticky-color, #5c4d14);
  --pinboard-note-text: #f3eed9;
  box-shadow: inset 0 -1px 0 rgba(255, 255, 255, 0.08);
}
.face.sticky.kind-note .layer-note {
  color: var(--pinboard-note-text);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.35), rgba(0, 0, 0, 0) 60%);
}
.face.sticky.kind-note .layer-note::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: 0;
  width: 26px;
  height: 26px;
  background: linear-gradient(135deg, transparent 50%, rgba(0, 0, 0, 0.12) 50%, rgba(0, 0, 0, 0.05));
  border-top-left-radius: 6px;
  pointer-events: none;
}
.face.sticky.kind-note .note-header ha-icon,
.face.sticky.kind-note .icon-button {
  color: inherit;
  opacity: 0.7;
}
.face.expired .layer-note,
.face.expired .layer-image img {
  filter: grayscale(0.6);
  opacity: 0.55;
}
.tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #fff;
  background: var(--error-color, #db4437);
  flex: none;
}
.image-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
}
.stage.natural .face.current {
  position: relative;
  inset: auto;
}
.scene.mode-fade .face {
  transition: opacity var(--pinboard-duration) ease;
}
.scene.mode-slide .face {
  transition: transform var(--pinboard-duration) var(--pinboard-easing);
}

/* ---------- layers ---------- */
.layer {
  position: absolute;
  inset: 0;
  display: none;
}
.face.kind-image .layer-image {
  display: block;
}
.face.kind-note .layer-note {
  display: flex;
  flex-direction: column;
  color: var(--primary-text-color);
}
.face.kind-audio .layer-audio {
  display: flex;
  flex-direction: column;
  color: var(--primary-text-color);
}

/* ---------- audio layer ---------- */
.audio-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0 20px 8px;
}
.audio-play {
  appearance: none;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: var(--primary-color);
  color: var(--text-primary-color, #fff);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
  transition: transform 150ms ease, box-shadow 150ms ease;
  padding: 0;
}
.audio-play ha-icon {
  --mdc-icon-size: 34px;
}
.audio-play:hover {
  transform: scale(1.05);
}
.audio-play:disabled {
  opacity: 0.5;
  cursor: default;
}
.audio-progress {
  width: 100%;
  max-width: 320px;
  height: 6px;
  border-radius: 3px;
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.12);
  cursor: pointer;
  overflow: hidden;
}
.audio-bar {
  height: 100%;
  width: 0;
  background: var(--primary-color);
  border-radius: 3px;
  transition: width 200ms linear;
}
.audio-time {
  font-size: 0.8em;
  color: var(--secondary-text-color);
  font-variant-numeric: tabular-nums;
}
.audio-empty {
  text-align: center;
  color: var(--secondary-text-color);
}
.audio-empty strong {
  display: block;
  color: var(--primary-text-color);
  font-weight: 500;
}
.audio-empty small {
  font-size: 0.85em;
}
.record {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08);
  color: var(--primary-text-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3;
  padding: 0;
  transition: background-color 150ms ease;
}
.record.active {
  background: var(--error-color, #db4437);
  color: #fff;
  animation: pinboard-pulse 1.2s ease-in-out infinite;
}
@keyframes pinboard-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(219, 68, 55, 0.5); }
  50% { box-shadow: 0 0 0 8px rgba(219, 68, 55, 0); }
}
.record:disabled {
  opacity: 0.5;
  cursor: default;
}
.audio-status {
  position: absolute;
  right: 54px;
  top: 16px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08);
  color: var(--primary-text-color);
  font-size: 0.78em;
  z-index: 3;
  max-width: calc(100% - 70px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.audio-status.error {
  background: var(--error-color, #db4437);
  color: #fff;
}
.stage.natural .face.current.kind-image .layer-image {
  position: relative;
  inset: auto;
}

.layer-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: var(--pinboard-fit, cover);
  background: var(--pinboard-placeholder-background);
}
.stage.natural .face.current .layer-image img {
  height: auto;
}
/* ---------- ken burns ---------- */
@keyframes pinboard-kenburns-a {
  from { transform: scale(1) translate(0, 0); }
  to { transform: scale(1.12) translate(-2.5%, 1.5%); }
}
@keyframes pinboard-kenburns-b {
  from { transform: scale(1.12) translate(2%, -2%); }
  to { transform: scale(1) translate(0, 0); }
}
.stage.ken-burns .face.kind-image.current img {
  animation: pinboard-kenburns-a 22s ease-in-out infinite alternate;
  will-change: transform;
}
.stage.ken-burns .face-b.kind-image.current img {
  animation-name: pinboard-kenburns-b;
}
@media (prefers-reduced-motion: reduce) {
  .stage.ken-burns .face.kind-image.current img {
    animation: none;
  }
}

/* ---------- markers ---------- */
.markers {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
}
.marker {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: auto;
}
.pin {
  appearance: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: var(--primary-color);
  color: #fff;
  font: inherit;
  font-size: 0.8em;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
  transition: transform 150ms ease;
}
.pin ha-icon {
  --mdc-icon-size: 16px;
}
.pin:hover,
.marker.open .pin {
  transform: scale(1.12);
}
.marker-label {
  appearance: none;
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  max-width: 200px;
  padding: 6px 10px;
  border: none;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  font: inherit;
  font-size: 0.8em;
  line-height: 1.3;
  text-align: left;
  white-space: normal;
  width: max-content;
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transition: opacity 150ms ease, visibility 0s linear 150ms;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
.marker-label::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: rgba(0, 0, 0, 0.8);
}
.marker.below .marker-label {
  bottom: auto;
  top: calc(100% + 8px);
}
.marker.below .marker-label::after {
  top: auto;
  bottom: 100%;
  border-top-color: transparent;
  border-bottom-color: rgba(0, 0, 0, 0.8);
}
.marker.align-left .marker-label {
  left: -13px;
  transform: none;
}
.marker.align-left .marker-label::after {
  left: 20px;
}
.marker.align-right .marker-label {
  left: auto;
  right: -13px;
  transform: none;
}
.marker.align-right .marker-label::after {
  left: auto;
  right: 14px;
  transform: none;
}
.marker.open .marker-label,
.marker:hover .marker-label {
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
}

/* ---------- camera button ---------- */
.camera {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3;
  padding: 0;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  transition: background-color 150ms ease;
}
.camera:hover,
.camera:focus-visible {
  background: rgba(0, 0, 0, 0.65);
  outline: none;
}
.camera:disabled {
  opacity: 0.5;
  cursor: default;
}
.camera-status {
  position: absolute;
  right: 54px;
  top: 16px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 0.78em;
  z-index: 3;
  max-width: calc(100% - 70px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.camera-status.error {
  background: var(--error-color, #db4437);
}

.placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  text-align: center;
  color: var(--secondary-text-color);
  background: var(--pinboard-placeholder-background);
  border: 2px dashed var(--divider-color, rgba(0, 0, 0, 0.12));
  border-radius: var(--pinboard-radius);
  box-sizing: border-box;
}
.stage.natural .placeholder {
  position: relative;
  min-height: 160px;
}
.placeholder ha-icon {
  --mdc-icon-size: 40px;
  opacity: 0.6;
}
.placeholder strong {
  color: var(--primary-text-color);
  font-weight: 500;
}
.placeholder small {
  font-size: 0.85em;
  max-width: 28em;
}

.title-overlay {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 36px 16px 14px;
  color: #fff;
  font-size: 1.15em;
  font-weight: 500;
  letter-spacing: 0.01em;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
  background: linear-gradient(to top, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0));
  pointer-events: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.stage.with-dots .title-overlay {
  padding-bottom: 26px;
}

/* ---------- note layer ---------- */
.note-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 12px 8px 16px;
  min-height: 24px;
}
.note-header ha-icon {
  color: var(--primary-color);
  flex: none;
}
.note-header .title {
  flex: 1;
  font-size: 1.05em;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.note-header.no-title .title {
  color: var(--secondary-text-color);
  font-weight: 400;
}
.note-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0 16px 8px;
  line-height: 1.5;
  font-size: 0.98em;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}
.note-body ha-markdown {
  display: block;
}
.note-body .note-text {
  white-space: pre-wrap;
  word-break: break-word;
}
.note-body .note-empty {
  color: var(--secondary-text-color);
}
.note-body .qr {
  display: flex;
  justify-content: center;
  height: min(100%, 260px);
  margin: 2px 0 10px;
}
.note-body .qr svg {
  height: 100%;
  max-width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  background: #fff;
}
.note-body .qr.qr-error {
  color: var(--error-color, #c62828);
  font-size: 0.9em;
}
.note-body .countdown {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  column-gap: 8px;
  margin: 4px 0 12px;
  text-align: center;
}
.countdown-value {
  font-size: clamp(2.2em, 14cqi, 4.2em);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.countdown-unit {
  font-size: 1.25em;
  font-weight: 500;
}
.countdown-caption {
  flex-basis: 100%;
  margin-top: 6px;
  font-size: 0.9em;
  opacity: 0.75;
}
.countdown.countdown-now .countdown-value {
  color: var(--primary-color);
}
.tinted .countdown.countdown-now .countdown-value,
.custom-text .countdown.countdown-now .countdown-value {
  color: inherit;
}
.countdown.countdown-past .countdown-value {
  opacity: 0.75;
}
.countdown.countdown-error {
  color: var(--error-color, #c62828);
  font-size: 0.9em;
}
.agenda {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  column-gap: 12px;
  margin: 4px 0 8px;
  line-height: 1.4;
}
.agenda-day,
.agenda-event {
  display: contents;
}
.agenda-date {
  grid-column: 1 / -1;
  font-size: 0.78em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.7;
  margin: 10px 0 2px;
}
.agenda-day:first-child .agenda-date {
  margin-top: 0;
}
.agenda-time,
.agenda-summary {
  padding-top: 3px;
}
.agenda-time {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  opacity: 0.75;
}
.agenda-summary {
  overflow-wrap: anywhere;
}
.agenda-detail {
  grid-column: 2;
  margin-top: -1px;
  font-size: 0.82em;
  opacity: 0.7;
  overflow-wrap: anywhere;
}
.todo-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 6px 0 4px;
}
.todo-suggestion {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font: inherit;
  font-size: 0.85em;
  line-height: 1.5;
  padding: 3px 10px 3px 6px;
  border-radius: 999px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: rgba(127, 127, 127, 0.1);
  color: inherit;
  cursor: pointer;
}
.todo-suggestion:hover {
  background: rgba(127, 127, 127, 0.2);
}
.todo-suggestion:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}
.todo-suggestion:disabled {
  opacity: 0.5;
  cursor: default;
}
.todo-suggestion ha-icon {
  --mdc-icon-size: 16px;
}
.checklist {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 4px 0 8px;
}
.check {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 4px 6px 4px 2px;
  border-radius: 8px;
  cursor: pointer;
  line-height: 1.4;
  transition: background-color 120ms ease;
}
.check:hover {
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.05);
}
.check input {
  appearance: none;
  flex: none;
  width: 18px;
  height: 18px;
  margin: 2px 0 0;
  border: 2px solid var(--secondary-text-color);
  border-radius: 5px;
  display: inline-grid;
  place-content: center;
  cursor: pointer;
  background: transparent;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.check input::before {
  content: "";
  width: 10px;
  height: 6px;
  border-left: 2.5px solid #fff;
  border-bottom: 2.5px solid #fff;
  transform: rotate(-45deg) translate(1px, -1px) scale(0);
  transition: transform 120ms ease;
}
.check input:checked {
  background: var(--primary-color);
  border-color: var(--primary-color);
}
.check input:checked::before {
  transform: rotate(-45deg) translate(1px, -1px) scale(1);
}
.check input:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}
.check.done span {
  text-decoration: line-through;
  opacity: 0.6;
}
.check.static {
  cursor: default;
}
.check.static:hover {
  background: transparent;
}
.check.static input {
  cursor: default;
  opacity: 0.7;
}
.check.busy {
  opacity: 0.6;
}
.todo-add {
  display: flex;
  gap: 8px;
  align-items: center;
  margin: 6px 0 4px;
}
.todo-add input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 0.95em;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  color: inherit;
  outline: none;
}
.todo-add input:focus {
  border-color: var(--primary-color);
}
.todo-add button {
  appearance: none;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: var(--primary-color);
  color: var(--text-primary-color, #fff);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.todo-add button:disabled {
  opacity: 0.5;
  cursor: default;
}
.todo-add button ha-icon {
  --mdc-icon-size: 20px;
}
.todo-item {
  display: flex;
  align-items: flex-start;
  gap: 4px;
}
.todo-item .check {
  flex: 1;
  min-width: 0;
}
.todo-item .todo-handle {
  width: 24px;
  height: 30px;
  margin: 2px -4px 0 -6px;
  cursor: grab;
  touch-action: none;
  color: var(--secondary-text-color);
  opacity: 0.55;
}
.todo-item .todo-handle:hover,
.todo-item .todo-handle:focus-visible {
  opacity: 1;
}
.dragging {
  position: relative;
  z-index: 1;
  border-radius: 6px;
  background: var(--card-background-color, #fff);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
}
.dragging .todo-handle {
  cursor: grabbing;
}
.todo-item .todo-edit {
  width: 30px;
  height: 30px;
  margin: 2px 0 0;
  opacity: 0;
}
.todo-item:hover .todo-edit,
.todo-item .todo-edit:focus-visible {
  opacity: 1;
}
@media (hover: none) {
  .todo-item .todo-edit { opacity: 0.6; }
}
.todo-due {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 2px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 0.78em;
  line-height: 1.6;
  white-space: nowrap;
  vertical-align: 1px;
  color: var(--secondary-text-color);
  background: rgba(127, 127, 127, 0.14);
}
.todo-due ha-icon {
  --mdc-icon-size: 13px;
}
.todo-due.today {
  color: var(--primary-color);
}
.todo-due.overdue {
  color: var(--error-color, #db4437);
  background: rgba(219, 68, 55, 0.12);
  font-weight: 500;
}
.check.done .todo-due {
  color: var(--secondary-text-color);
  background: rgba(127, 127, 127, 0.14);
  font-weight: normal;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
.todo-undo {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0;
  padding: 4px 4px 4px 10px;
  border-radius: 8px;
  font-size: 0.9em;
  background: rgba(127, 127, 127, 0.14);
}
.todo-undo span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.todo-desc {
  margin: -2px 0 6px 30px;
  font-size: 0.9em;
  color: var(--secondary-text-color);
  line-height: 1.4;
}
.todo-desc p:first-child { margin-top: 0; }
.todo-desc p:last-child { margin-bottom: 0; }
.todo-editor {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 2px 0 8px 30px;
}
.todo-editor input,
.todo-editor textarea {
  width: 100%;
  box-sizing: border-box;
  font: inherit;
  font-size: 0.95em;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  color: inherit;
  outline: none;
  resize: vertical;
}
.todo-editor input:focus,
.todo-editor textarea:focus {
  border-color: var(--primary-color);
}
.todo-editor .todo-due-fields {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9em;
  color: var(--secondary-text-color);
}
.todo-editor .todo-due-fields input {
  width: auto;
  flex: 1;
  min-width: 0;
  color: var(--primary-text-color);
}
.todo-editor .todo-due-fields input[type="time"] {
  flex: 0 1 7.5em;
}
.todo-editor .actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.todo-editor .actions .spacer {
  flex: 1;
}
.history-panel {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0 16px 8px;
}
.history-panel.hidden {
  display: none;
}
.history-row {
  padding: 6px 0;
  border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
}
.history-row:first-child {
  border-top: none;
}
.history-meta {
  font-size: 0.75em;
  color: var(--secondary-text-color);
  margin-bottom: 2px;
}
.history-text {
  font-size: 0.92em;
  white-space: pre-wrap;
  word-break: break-word;
}
.history-empty {
  font-size: 0.85em;
  color: var(--secondary-text-color);
  padding: 8px 0;
}
.note-footer .expand-button {
  margin-left: auto;
  width: 30px;
  height: 30px;
  margin-top: -4px;
  margin-bottom: -4px;
}
.note-footer .history-button + .expand-button,
.note-footer .expand-button + .history-button {
  margin-left: 0;
}
:host([expanded]) .expand-button {
  display: none !important;
}

/* ---------- enlarged view ---------- */
.expand-dialog {
  border: none;
  padding: 0;
  margin: auto;
  width: min(92vw, 680px);
  max-height: 92vh;
  border-radius: 16px;
  background: var(--ha-card-background, var(--card-background-color, #fff));
  color: var(--primary-text-color);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}
.expand-dialog::backdrop {
  background: rgba(0, 0, 0, 0.55);
}
.expand-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 10px 6px 20px;
  font-size: 1.1em;
  font-weight: 500;
}
.expand-header .title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.expand-body {
  padding: 0 12px 12px;
}
.expand-body pinboard-card {
  display: block;
  height: min(72vh, 720px);
}
.note-footer .history-button {
  margin-left: auto;
  width: 30px;
  height: 30px;
  margin-top: -4px;
  margin-bottom: -4px;
}
.note-footer .history-button.active {
  color: var(--primary-color);
}
.todo-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 8px 0 2px;
  font-size: 0.75em;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--secondary-text-color);
}
.todo-clear {
  padding: 2px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  color: var(--primary-color);
  cursor: pointer;
}
.todo-clear:hover {
  background: rgba(127, 127, 127, 0.14);
}
.todo-clear:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 1px;
}
.note-body .note-empty small {
  display: block;
  margin-top: 4px;
  font-size: 0.85em;
}
.note-body p:first-child,
.note-body ha-markdown p:first-child {
  margin-top: 0;
}
.note-footer,
.audio-footer {
  position: relative;
  display: flex;
  align-items: center;
  padding: 4px 16px 10px;
  min-height: 26px;
}
.note-footer::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -28px;
  height: 28px;
  background: linear-gradient(to bottom, transparent, var(--pinboard-note-background));
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms ease;
}
.layer-note.scrollable:not(.at-end) .note-footer::before {
  opacity: 1;
}
.note-meta,
.audio-meta {
  max-width: 55%;
  font-size: 0.75em;
  color: var(--secondary-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.note-meta:empty,
.audio-meta:empty {
  display: none;
}

.icon-button {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--secondary-text-color);
  width: 36px;
  height: 36px;
  margin: -6px -6px -6px 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  transition: background-color 150ms ease, color 150ms ease;
}
.icon-button:hover,
.icon-button:focus-visible {
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08);
  color: var(--primary-color);
  outline: none;
}

.note-editor {
  display: none;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  gap: 8px;
  padding: 0 16px 12px;
}
.note-editor.visible {
  display: flex;
}
.md-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}
.md-button {
  appearance: none;
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.75;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.md-button ha-icon {
  --mdc-icon-size: 20px;
}
.md-button:hover,
.md-button:focus-visible {
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08);
  opacity: 1;
  outline: none;
}
.note-editor textarea {
  flex: 1;
  min-height: 72px;
  width: 100%;
  box-sizing: border-box;
  resize: none;
  padding: 10px 12px;
  font: inherit;
  line-height: 1.45;
  color: var(--primary-text-color);
  background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  outline: none;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.note-editor textarea:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(var(--rgb-primary-color, 3, 169, 244), 0.2);
}
.note-editor .actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.note-editor .counter {
  flex: 1;
  font-size: 0.8em;
  color: var(--secondary-text-color);
}
.note-editor .counter.over {
  color: var(--error-color, #db4437);
}
.btn {
  appearance: none;
  font: inherit;
  font-size: 0.9em;
  font-weight: 500;
  letter-spacing: 0.02em;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: transparent;
  color: var(--primary-text-color);
  cursor: pointer;
  transition: background-color 150ms ease, opacity 150ms ease;
}
.btn:hover:not(:disabled) {
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
}
.btn.primary {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--text-primary-color, #fff);
}
.btn.primary:hover:not(:disabled) {
  filter: brightness(1.08);
}
.btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.error-text {
  color: var(--error-color, #db4437);
  font-size: 0.85em;
}
.error-text:empty {
  display: none;
}

/* ---------- overlay: arrows, dots, hint badge ---------- */
.overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
}
.nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  cursor: pointer;
  opacity: 0;
  transition: opacity 200ms ease, background-color 150ms ease;
  padding: 0;
  pointer-events: auto;
}
.nav.prev { left: 8px; }
.nav.next { right: 8px; }
.nav:hover,
.nav:focus-visible {
  background: rgba(0, 0, 0, 0.55);
  outline: none;
}
.stage:hover .nav,
.stage:focus-within .nav {
  opacity: 1;
}
@media (hover: none) {
  .nav { opacity: 0.8; }
}
.stage.kind-note .nav {
  /* Arrows would sit on top of the text; notes are turned with a tap, a swipe, the dots or the keys. */
  display: none;
}
.stage.editing .nav {
  display: none;
}

.dots {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  display: flex;
  gap: 6px;
  pointer-events: auto;
}
.dots button {
  appearance: none;
  border: none;
  padding: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
  cursor: pointer;
  transition: transform 150ms ease, background-color 150ms ease;
}
.dots button.active {
  background: #fff;
  transform: scale(1.3);
}
.stage.kind-note .dots button {
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.25);
  box-shadow: none;
}
.stage.kind-note .dots button.active {
  background: var(--primary-color);
}

.badge {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px 5px 8px;
  border-radius: 999px;
  font-size: 0.78em;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--pinboard-badge-color);
  background: var(--pinboard-badge-background);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  opacity: 0.85;
  transition: opacity 200ms ease, transform 200ms ease;
}
.badge ha-icon {
  --mdc-icon-size: 16px;
}
.stage.kind-note .badge {
  color: var(--primary-text-color);
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08);
}
.stage:hover .badge {
  opacity: 1;
  transform: translateY(-2px);
}
.stage.editing .badge,
.stage.editing .dots {
  display: none;
}
@media (hover: hover) {
  .stage.hover-flip:not(.editing):hover .badge {
    opacity: 0;
  }
}

/* ---------- tile grid (layout: grid) ---------- */
.tiles-card {
  display: flex;
  flex-direction: column;
  padding: var(--pinboard-tile-gap, 8px);
  box-sizing: border-box;
}
.tiles-header {
  padding: 4px 8px 8px;
  font-size: 1.05em;
  font-weight: 500;
  color: var(--primary-text-color);
}
.tiles {
  flex: 1;
  min-height: 0;
  display: grid;
  gap: var(--pinboard-tile-gap, 8px);
  grid-template-columns: repeat(auto-fill, minmax(min(var(--pinboard-tile-min, 150px), 100%), 1fr));
  grid-auto-rows: minmax(0, 1fr);
}
.tiles.fixed-columns {
  grid-template-columns: repeat(var(--pinboard-columns, 2), minmax(0, 1fr));
}
.tiles pinboard-card {
  min-width: 0;
  min-height: 0;
  --ha-card-border-width: 0;
  --ha-card-box-shadow: none;
  --ha-card-border-radius: calc(var(--pinboard-radius) - 4px);
}

/* ---------- small cards ---------- */
@container (max-width: 260px) {
  .badge span { display: none; }
  .badge { padding: 5px; gap: 0; }
  .title-overlay { font-size: 1em; padding: 24px 12px 10px; }
  .stage.with-dots .title-overlay { padding-bottom: 22px; }
  .note-header { padding: 8px 8px 4px 12px; gap: 8px; }
  .note-header .title { font-size: 1em; }
  .note-header ha-icon { --mdc-icon-size: 20px; }
  .note-body { padding: 0 12px 6px; font-size: 0.92em; line-height: 1.4; }
  .note-footer { padding: 2px 12px 8px; }
  .nav { width: 28px; height: 28px; }
  .nav ha-icon { --mdc-icon-size: 20px; }
  .placeholder small { display: none; }
}
@container (max-height: 160px) {
  .note-meta { display: none; }
  .note-header { padding-top: 6px; padding-bottom: 2px; }
  .note-body { padding-bottom: 4px; }
  .note-footer { padding-top: 0; padding-bottom: 6px; min-height: 22px; }
  .title-overlay { padding-top: 20px; }
  .placeholder ha-icon { display: none; }
}
`,Bt=`
:host {
  display: block;
}
.version {
  margin-top: 16px;
  font-size: 0.75em;
  color: var(--secondary-text-color);
  text-align: right;
}
`;var vo=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];function Be(r,e,t=new Date){let o=Math.round((r.getTime()-t.getTime())/1e3);if(!Number.isFinite(o))return"";let i=new Intl.RelativeTimeFormat(e,{numeric:"auto"}),n=Math.abs(o);for(let[a,s]of vo)if(n>=s)return i.format(Math.round(o/s),a);return i.format(0,"second")}var xo=24*3600*1e3,wo=/^(\d{4})-(\d{2})-(\d{2})$/;function Rt(r){return new Date(r.getFullYear(),r.getMonth(),r.getDate()).getTime()}function Je(r){if(!r)return null;let e=wo.exec(r.trim());if(e){let o=new Date(Number(e[1]),Number(e[2])-1,Number(e[3]));return Number.isNaN(o.getTime())?null:{date:o,allDay:!0}}let t=new Date(r);return Number.isNaN(t.getTime())?null:{date:t,allDay:!1}}function Ft(r,e,t=new Date){let o=Je(r);if(!o)return null;let{date:i,allDay:n}=o,a=Math.round((Rt(i)-Rt(t))/xo),d=(n?a<0:i.getTime()<t.getTime())?"overdue":a===0?"today":"upcoming",l;if(Math.abs(a)<=1)l=new Intl.RelativeTimeFormat(e,{numeric:"auto"}).format(a,"day"),l=l.charAt(0).toLocaleUpperCase(e)+l.slice(1);else{let c={weekday:"short",day:"numeric",month:"short"};i.getFullYear()!==t.getFullYear()&&(c.year="numeric"),l=new Intl.DateTimeFormat(e,c).format(i)}return n||(l+=` ${new Intl.DateTimeFormat(e,{hour:"2-digit",minute:"2-digit"}).format(i)}`),{date:i,allDay:n,state:d,text:l}}function Ot(r){let e=t=>Je(t.due)?.date.getTime()??Number.POSITIVE_INFINITY;return r.map((t,o)=>({item:t,index:o,at:e(t)})).sort((t,o)=>t.at-o.at||t.index-o.index).map(({item:t})=>t)}var ze=r=>String(r).padStart(2,"0");function jt(r){let e=Je(r);if(!e)return{date:"",time:""};let{date:t,allDay:o}=e;return{date:`${t.getFullYear()}-${ze(t.getMonth()+1)}-${ze(t.getDate())}`,time:o?"":`${ze(t.getHours())}:${ze(t.getMinutes())}`}}function Ut(r,e,t,o){return e===r.date&&t===r.time?{}:e?!t&&o?{due_date:e}:{due_datetime:`${e} ${t||"00:00"}:00`}:r.date?o?{due_date:null}:{due_datetime:null}:{}}var ko=[{format:"bold",icon:"mdi:format-bold",label:"fmtBold"},{format:"italic",icon:"mdi:format-italic",label:"fmtItalic"},{format:"heading",icon:"mdi:format-header-2",label:"fmtHeading"},{format:"list",icon:"mdi:format-list-bulleted",label:"fmtList"},{format:"checklist",icon:"mdi:format-list-checks",label:"fmtChecklist"},{format:"link",icon:"mdi:link-variant",label:"fmtLink"}];function et(r,e,t,o){let{selectionStart:i,selectionEnd:n,value:a}=r,s=a.slice(i,n)||o,d=`${e}${s}${t}`;r.setRangeText(d,i,n,"end"),a.slice(i,n)||r.setSelectionRange(i+e.length,i+e.length+o.length)}function tt(r,e){let{selectionStart:t,selectionEnd:o,value:i}=r,n=i.lastIndexOf(`
`,t-1)+1,a=i.indexOf(`
`,o),s=a<0?i.length:a,l=i.slice(n,s).split(`
`),c=l.every(p=>p.startsWith(e)),u=l.map(p=>c?p.slice(e.length):`${e}${p}`).join(`
`);r.setRangeText(u,n,s,"select")}function Eo(r,e,t){switch(r.focus(),e){case"bold":et(r,"**","**",t.text??"text");break;case"italic":et(r,"*","*",t.text??"text");break;case"heading":tt(r,"## ");break;case"list":tt(r,"- ");break;case"checklist":tt(r,"- [ ] ");break;case"link":et(r,"[","](https://)",t.link??"link text");break}r.dispatchEvent(new Event("input",{bubbles:!0}))}function _e(r,e,t=[]){let o=document.createElement("div");o.className="md-toolbar";for(let i of ko){let n=document.createElement("button");n.type="button",n.className="md-button",n.title=e(i.label),n.setAttribute("aria-label",e(i.label)),n.innerHTML=`<ha-icon icon="${i.icon}"></ha-icon>`,n.addEventListener("mousedown",a=>a.preventDefault()),n.addEventListener("click",a=>{a.stopPropagation(),Eo(r,i.format,{text:e("fmtPlaceholder"),link:e("fmtLinkPlaceholder")})}),o.append(n)}for(let i of t)o.append(i);return o}var U=class extends Error{constructor(t,o){super(t);this.code=o}code};async function $t(r,e,t){if(r.fetchWithAuth)return r.fetchWithAuth(e,t);let o=r.auth?.data?.access_token??"";return fetch(e,{...t,headers:{Authorization:`Bearer ${o}`}})}function qt(r){if(r.status===413)throw new U("too large","too_large");if(r.status===401||r.status===403)throw new U("forbidden","forbidden");if(!r.ok)throw new U(`${r.status} ${r.statusText}`,"http")}async function To(r,e,t=.85,o){if(!e&&!o||!r.type.startsWith("image/")||r.type==="image/svg+xml"||r.type==="image/gif")return r;let i;try{i=await createImageBitmap(r,{imageOrientation:"from-image"})}catch{return r}let{width:n,height:a}=i,s=0,d=0,l=n,c=a;o&&o>0&&(n/a>o?(l=Math.round(a*o),s=Math.round((n-l)/2)):(c=Math.round(n/o),d=Math.round((a-c)/2)));let u=Math.max(l,c),p=e&&u>e?e/u:1;if(p===1&&l===n&&c===a)return i.close(),r;let y=document.createElement("canvas");y.width=Math.max(1,Math.round(l*p)),y.height=Math.max(1,Math.round(c*p));let k=y.getContext("2d");if(!k)return i.close(),r;k.drawImage(i,s,d,l,c,0,0,y.width,y.height),i.close();let w=r.type==="image/png",P=w?"image/png":"image/jpeg",L=await new Promise(E=>y.toBlob(E,P,w?void 0:t));if(!L)return r;let f=w?r.name:r.name.replace(/\.[a-z0-9]+$/i,"")+".jpg";return new File([L],f,{type:P})}async function Ao(r,e){let t=new FormData;t.append("file",e);let o=await $t(r,"/api/image/upload",{method:"POST",body:t});return qt(o),`/api/image/serve/${(await o.json()).id}/original`}async function Vt(r,e,t){let o=t.trim().replace(/^\/+|\/+$/g,""),i=`${$}media_source/local${o?`/${o}`:""}`,n=e.name.replace(/[^A-Za-z0-9._-]+/g,"_")||"picture.jpg",a=new File([e],`${Date.now()}-${n}`,{type:e.type}),s=new FormData;s.append("media_content_id",i),s.append("file",a);let d=await $t(r,"/api/media_source/local_source/upload",{method:"POST",body:s});return qt(d),(await d.json()).media_content_id}function Re(r,e,t,o="memo"){let i=e.type.includes("mp4")||e.type.includes("aac")?"m4a":e.type.includes("ogg")?"ogg":e.type.includes("wav")?"wav":"webm",n=new File([e],`${o}.${i}`,{type:e.type||"audio/webm"});return Vt(r,n,t)}function Fe(){let r=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"],e=window.MediaRecorder;return e?.isTypeSupported?r.find(t=>e.isTypeSupported?.(t))??"":""}async function Oe(r,e,t){let o=await To(e,t.maxSize,t.quality,t.cropAspect);return t.target==="media"?Vt(r,o,t.folder):Ao(r,o)}var ot=/^(\s*)[-*+]\s+\[([ xX])\]\s?(.*)$/;function Kt(r){let e=r.split(`
`),t=[],o=[],i=[],n=()=>{o.length&&o.some(s=>s.trim()!=="")&&t.push({type:"markdown",text:o.join(`
`)}),o=[]},a=()=>{i.length&&t.push({type:"checklist",items:i}),i=[]};return e.forEach((s,d)=>{let l=ot.exec(s);l?(n(),i.push({line:d,checked:l[2]!==" ",text:l[3]})):(a(),o.push(s))}),n(),a(),t}function Wt(r){return r.split(`
`).some(e=>ot.test(e))}function Yt(r,e,t){let o=r.split(`
`),i=ot.exec(o[e]??"");return i?(o[e]=`${i[1]}- [${t?"x":" "}] ${i[3]}`,o.join(`
`)):r}function it(r){return/\{\{|\{%/.test(r)}function je(r){let e=r.trim();if(!e)return null;let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);if(t)return new Date(Number(t[1]),Number(t[2])-1,Number(t[3]),23,59,59,999);let o=new Date(e.includes("T")?e:e.replace(" ","T"));return Number.isNaN(o.getTime())?null:o}function Ue(r,e=new Date){let t=je(r);return t!==null&&t.getTime()<e.getTime()}function Lo(r){let e=r.trim();if(!e)return null;let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);return t?new Date(Number(t[1]),Number(t[2])-1,Number(t[3])):je(e)}function Gt(r,e=new Date){let t=Lo(r);return t===null||t.getTime()<=e.getTime()}var he={yellow:{light:"#fff3a8",dark:"#5c4d14"},green:{light:"#d4f5cd",dark:"#1f4d2a"},blue:{light:"#d6ebff",dark:"#1e3a5c"},pink:{light:"#ffd9e6",dark:"#5c2a3d"},orange:{light:"#ffe0b8",dark:"#5c3a14"},purple:{light:"#e6dcff",dark:"#3b2a5c"},grey:{light:"#e9e9ee",dark:"#3a3a42"}},nt=he.yellow;function at(r,e=!1){let t=r.trim().toLowerCase();if(!t)return null;let o=he[t];return o?e?o.dark:o.light:r.trim()}function Xt(r,e){let t=r.trim().toLowerCase();return!t||t==="auto"?e?So(e):null:t==="light"||t==="white"?"#ffffff":t==="dark"||t==="black"?"#1f1f1f":r.trim()}function So(r){let e=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r.trim()),t=255,o=255,i=255;if(e){let a=e[1];a.length===3&&(a=a.split("").map(s=>s+s).join("")),t=Number.parseInt(a.slice(0,2),16),o=Number.parseInt(a.slice(2,4),16),i=Number.parseInt(a.slice(4,6),16)}else{let a=/^rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(r.trim());a&&(t=Number(a[1]),o=Number(a[2]),i=Number(a[3]))}return(.299*t+.587*o+.114*i)/255>.55?"#1f1f1f":"#ffffff"}var re=function(r,e){let i=r,n=me[e],a=null,s=0,d=null,l=[],c={},u=function(h,g){s=i*4+17,a=(function(_){let m=new Array(_);for(let b=0;b<_;b+=1){m[b]=new Array(_);for(let v=0;v<_;v+=1)m[b][v]=null}return m})(s),p(0,0),p(s-7,0),p(0,s-7),w(),k(),L(h,g),i>=7&&P(h),d==null&&(d=x(i,n,l)),f(d,g)},p=function(h,g){for(let _=-1;_<=7;_+=1)if(!(h+_<=-1||s<=h+_))for(let m=-1;m<=7;m+=1)g+m<=-1||s<=g+m||(0<=_&&_<=6&&(m==0||m==6)||0<=m&&m<=6&&(_==0||_==6)||2<=_&&_<=4&&2<=m&&m<=4?a[h+_][g+m]=!0:a[h+_][g+m]=!1)},y=function(){let h=0,g=0;for(let _=0;_<8;_+=1){u(!0,_);let m=Q.getLostPoint(c);(_==0||h>m)&&(h=m,g=_)}return g},k=function(){for(let h=8;h<s-8;h+=1)a[h][6]==null&&(a[h][6]=h%2==0);for(let h=8;h<s-8;h+=1)a[6][h]==null&&(a[6][h]=h%2==0)},w=function(){let h=Q.getPatternPosition(i);for(let g=0;g<h.length;g+=1)for(let _=0;_<h.length;_+=1){let m=h[g],b=h[_];if(a[m][b]==null)for(let v=-2;v<=2;v+=1)for(let T=-2;T<=2;T+=1)v==-2||v==2||T==-2||T==2||v==0&&T==0?a[m+v][b+T]=!0:a[m+v][b+T]=!1}},P=function(h){let g=Q.getBCHTypeNumber(i);for(let _=0;_<18;_+=1){let m=!h&&(g>>_&1)==1;a[Math.floor(_/3)][_%3+s-8-3]=m}for(let _=0;_<18;_+=1){let m=!h&&(g>>_&1)==1;a[_%3+s-8-3][Math.floor(_/3)]=m}},L=function(h,g){let _=n<<3|g,m=Q.getBCHTypeInfo(_);for(let b=0;b<15;b+=1){let v=!h&&(m>>b&1)==1;b<6?a[b][8]=v:b<8?a[b+1][8]=v:a[s-15+b][8]=v}for(let b=0;b<15;b+=1){let v=!h&&(m>>b&1)==1;b<8?a[8][s-b-1]=v:b<9?a[8][15-b-1+1]=v:a[8][15-b-1]=v}a[s-8][8]=!h},f=function(h,g){let _=-1,m=s-1,b=7,v=0,T=Q.getMaskFunction(g);for(let N=s-1;N>0;N-=2)for(N==6&&(N-=1);;){for(let H=0;H<2;H+=1)if(a[m][N-H]==null){let B=!1;v<h.length&&(B=(h[v]>>>b&1)==1),T(m,N-H)&&(B=!B),a[m][N-H]=B,b-=1,b==-1&&(v+=1,b=7)}if(m+=_,m<0||s<=m){m-=_,_=-_;break}}},E=function(h,g){let _=0,m=0,b=0,v=new Array(g.length),T=new Array(g.length);for(let S=0;S<g.length;S+=1){let z=g[S].dataCount,j=g[S].totalCount-z;m=Math.max(m,z),b=Math.max(b,j),v[S]=new Array(z);for(let q=0;q<v[S].length;q+=1)v[S][q]=255&h.getBuffer()[q+_];_+=z;let Ke=Q.getErrorCorrectPolynomial(j),ut=ge(v[S],Ke.getLength()-1).mod(Ke);T[S]=new Array(Ke.getLength()-1);for(let q=0;q<T[S].length;q+=1){let pt=q+ut.getLength()-T[S].length;T[S][q]=pt>=0?ut.getAt(pt):0}}let N=0;for(let S=0;S<g.length;S+=1)N+=g[S].totalCount;let H=new Array(N),B=0;for(let S=0;S<m;S+=1)for(let z=0;z<g.length;z+=1)S<v[z].length&&(H[B]=v[z][S],B+=1);for(let S=0;S<b;S+=1)for(let z=0;z<g.length;z+=1)S<T[z].length&&(H[B]=T[z][S],B+=1);return H},x=function(h,g,_){let m=Qt.getRSBlocks(h,g),b=Zt();for(let T=0;T<_.length;T+=1){let N=_[T];b.put(N.getMode(),4),b.put(N.getLength(),Q.getLengthInBits(N.getMode(),h)),N.write(b)}let v=0;for(let T=0;T<m.length;T+=1)v+=m[T].dataCount;if(b.getLengthInBits()>v*8)throw"code length overflow. ("+b.getLengthInBits()+">"+v*8+")";for(b.getLengthInBits()+4<=v*8&&b.put(0,4);b.getLengthInBits()%8!=0;)b.putBit(!1);for(;!(b.getLengthInBits()>=v*8||(b.put(236,8),b.getLengthInBits()>=v*8));)b.put(17,8);return E(b,m)};c.addData=function(h,g){g=g||"Byte";let _=null;switch(g){case"Numeric":_=Co(h);break;case"Alphanumeric":_=Mo(h);break;case"Byte":_=Do(h);break;case"Kanji":_=Po(h);break;default:throw"mode:"+g}l.push(_),d=null},c.isDark=function(h,g){if(h<0||s<=h||g<0||s<=g)throw h+","+g;return a[h][g]},c.getModuleCount=function(){return s},c.make=function(){if(i<1){let h=1;for(;h<40;h++){let g=Qt.getRSBlocks(h,n),_=Zt();for(let b=0;b<l.length;b++){let v=l[b];_.put(v.getMode(),4),_.put(v.getLength(),Q.getLengthInBits(v.getMode(),h)),v.write(_)}let m=0;for(let b=0;b<g.length;b++)m+=g[b].dataCount;if(_.getLengthInBits()<=m*8)break}i=h}u(!1,y())},c.createTableTag=function(h,g){h=h||2,g=typeof g>"u"?h*4:g;let _="";_+='<table style="',_+=" border-width: 0px; border-style: none;",_+=" border-collapse: collapse;",_+=" padding: 0px; margin: "+g+"px;",_+='">',_+="<tbody>";for(let m=0;m<c.getModuleCount();m+=1){_+="<tr>";for(let b=0;b<c.getModuleCount();b+=1)_+='<td style="',_+=" border-width: 0px; border-style: none;",_+=" border-collapse: collapse;",_+=" padding: 0px; margin: 0px;",_+=" width: "+h+"px;",_+=" height: "+h+"px;",_+=" background-color: ",_+=c.isDark(m,b)?"#000000":"#ffffff",_+=";",_+='"/>';_+="</tr>"}return _+="</tbody>",_+="</table>",_},c.createSvgTag=function(h,g,_,m){let b={};typeof arguments[0]=="object"&&(b=arguments[0],h=b.cellSize,g=b.margin,_=b.alt,m=b.title),h=h||2,g=typeof g>"u"?h*4:g,_=typeof _=="string"?{text:_}:_||{},_.text=_.text||null,_.id=_.text?_.id||"qrcode-description":null,m=typeof m=="string"?{text:m}:m||{},m.text=m.text||null,m.id=m.text?m.id||"qrcode-title":null;let v=c.getModuleCount()*h+g*2,T,N,H,B,S="",z;for(z="l"+h+",0 0,"+h+" -"+h+",0 0,-"+h+"z ",S+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',S+=b.scalable?"":' width="'+v+'px" height="'+v+'px"',S+=' viewBox="0 0 '+v+" "+v+'" ',S+=' preserveAspectRatio="xMinYMin meet"',S+=m.text||_.text?' role="img" aria-labelledby="'+M([m.id,_.id].join(" ").trim())+'"':"",S+=">",S+=m.text?'<title id="'+M(m.id)+'">'+M(m.text)+"</title>":"",S+=_.text?'<description id="'+M(_.id)+'">'+M(_.text)+"</description>":"",S+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',S+='<path d="',H=0;H<c.getModuleCount();H+=1)for(B=H*h+g,T=0;T<c.getModuleCount();T+=1)c.isDark(H,T)&&(N=T*h+g,S+="M"+N+","+B+z);return S+='" stroke="transparent" fill="black"/>',S+="</svg>",S},c.createDataURL=function(h,g){h=h||2,g=typeof g>"u"?h*4:g;let _=c.getModuleCount()*h+g*2,m=g,b=_-g;return zo(_,_,function(v,T){if(m<=v&&v<b&&m<=T&&T<b){let N=Math.floor((v-m)/h),H=Math.floor((T-m)/h);return c.isDark(H,N)?0:1}else return 1})},c.createImgTag=function(h,g,_){h=h||2,g=typeof g>"u"?h*4:g;let m=c.getModuleCount()*h+g*2,b="";return b+="<img",b+=' src="',b+=c.createDataURL(h,g),b+='"',b+=' width="',b+=m,b+='"',b+=' height="',b+=m,b+='"',_&&(b+=' alt="',b+=M(_),b+='"'),b+="/>",b};let M=function(h){let g="";for(let _=0;_<h.length;_+=1){let m=h.charAt(_);switch(m){case"<":g+="&lt;";break;case">":g+="&gt;";break;case"&":g+="&amp;";break;case'"':g+="&quot;";break;default:g+=m;break}}return g},D=function(h){h=typeof h>"u"?2:h;let _=c.getModuleCount()*1+h*2,m=h,b=_-h,v,T,N,H,B,S={"██":"█","█ ":"▀"," █":"▄","  ":" "},z={"██":"▀","█ ":"▀"," █":" ","  ":" "},j="";for(v=0;v<_;v+=2){for(N=Math.floor((v-m)/1),H=Math.floor((v+1-m)/1),T=0;T<_;T+=1)B="█",m<=T&&T<b&&m<=v&&v<b&&c.isDark(N,Math.floor((T-m)/1))&&(B=" "),m<=T&&T<b&&m<=v+1&&v+1<b&&c.isDark(H,Math.floor((T-m)/1))?B+=" ":B+="█",j+=h<1&&v+1>=b?z[B]:S[B];j+=`
`}return _%2&&h>0?j.substring(0,j.length-_-1)+Array(_+1).join("▀"):j.substring(0,j.length-1)};return c.createASCII=function(h,g){if(h=h||1,h<2)return D(g);h-=1,g=typeof g>"u"?h*2:g;let _=c.getModuleCount()*h+g*2,m=g,b=_-g,v,T,N,H,B=Array(h+1).join("██"),S=Array(h+1).join("  "),z="",j="";for(v=0;v<_;v+=1){for(N=Math.floor((v-m)/h),j="",T=0;T<_;T+=1)H=1,m<=T&&T<b&&m<=v&&v<b&&c.isDark(N,Math.floor((T-m)/h))&&(H=0),j+=H?B:S;for(N=0;N<h;N+=1)z+=j+`
`}return z.substring(0,z.length-1)},c.renderTo2dContext=function(h,g){g=g||2;let _=c.getModuleCount();for(let m=0;m<_;m++)for(let b=0;b<_;b++)h.fillStyle=c.isDark(m,b)?"black":"white",h.fillRect(b*g,m*g,g,g)},c};re.stringToBytes=function(r){let e=[];for(let t=0;t<r.length;t+=1){let o=r.charCodeAt(t);e.push(o&255)}return e};re.createStringToBytes=function(r,e){let t=(function(){let i=Io(r),n=function(){let d=i.read();if(d==-1)throw"eof";return d},a=0,s={};for(;;){let d=i.read();if(d==-1)break;let l=n(),c=n(),u=n(),p=String.fromCharCode(d<<8|l),y=c<<8|u;s[p]=y,a+=1}if(a!=e)throw a+" != "+e;return s})(),o=63;return function(i){let n=[];for(let a=0;a<i.length;a+=1){let s=i.charCodeAt(a);if(s<128)n.push(s);else{let d=t[i.charAt(a)];typeof d=="number"?(d&255)==d?n.push(d):(n.push(d>>>8),n.push(d&255)):n.push(o)}}return n}};var F={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},me={L:1,M:0,Q:3,H:2},X={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},Q=(function(){let r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,t=7973,o=21522,i={},n=function(a){let s=0;for(;a!=0;)s+=1,a>>>=1;return s};return i.getBCHTypeInfo=function(a){let s=a<<10;for(;n(s)-n(e)>=0;)s^=e<<n(s)-n(e);return(a<<10|s)^o},i.getBCHTypeNumber=function(a){let s=a<<12;for(;n(s)-n(t)>=0;)s^=t<<n(s)-n(t);return a<<12|s},i.getPatternPosition=function(a){return r[a-1]},i.getMaskFunction=function(a){switch(a){case X.PATTERN000:return function(s,d){return(s+d)%2==0};case X.PATTERN001:return function(s,d){return s%2==0};case X.PATTERN010:return function(s,d){return d%3==0};case X.PATTERN011:return function(s,d){return(s+d)%3==0};case X.PATTERN100:return function(s,d){return(Math.floor(s/2)+Math.floor(d/3))%2==0};case X.PATTERN101:return function(s,d){return s*d%2+s*d%3==0};case X.PATTERN110:return function(s,d){return(s*d%2+s*d%3)%2==0};case X.PATTERN111:return function(s,d){return(s*d%3+(s+d)%2)%2==0};default:throw"bad maskPattern:"+a}},i.getErrorCorrectPolynomial=function(a){let s=ge([1],0);for(let d=0;d<a;d+=1)s=s.multiply(ge([1,Z.gexp(d)],0));return s},i.getLengthInBits=function(a,s){if(1<=s&&s<10)switch(a){case F.MODE_NUMBER:return 10;case F.MODE_ALPHA_NUM:return 9;case F.MODE_8BIT_BYTE:return 8;case F.MODE_KANJI:return 8;default:throw"mode:"+a}else if(s<27)switch(a){case F.MODE_NUMBER:return 12;case F.MODE_ALPHA_NUM:return 11;case F.MODE_8BIT_BYTE:return 16;case F.MODE_KANJI:return 10;default:throw"mode:"+a}else if(s<41)switch(a){case F.MODE_NUMBER:return 14;case F.MODE_ALPHA_NUM:return 13;case F.MODE_8BIT_BYTE:return 16;case F.MODE_KANJI:return 12;default:throw"mode:"+a}else throw"type:"+s},i.getLostPoint=function(a){let s=a.getModuleCount(),d=0;for(let u=0;u<s;u+=1)for(let p=0;p<s;p+=1){let y=0,k=a.isDark(u,p);for(let w=-1;w<=1;w+=1)if(!(u+w<0||s<=u+w))for(let P=-1;P<=1;P+=1)p+P<0||s<=p+P||w==0&&P==0||k==a.isDark(u+w,p+P)&&(y+=1);y>5&&(d+=3+y-5)}for(let u=0;u<s-1;u+=1)for(let p=0;p<s-1;p+=1){let y=0;a.isDark(u,p)&&(y+=1),a.isDark(u+1,p)&&(y+=1),a.isDark(u,p+1)&&(y+=1),a.isDark(u+1,p+1)&&(y+=1),(y==0||y==4)&&(d+=3)}for(let u=0;u<s;u+=1)for(let p=0;p<s-6;p+=1)a.isDark(u,p)&&!a.isDark(u,p+1)&&a.isDark(u,p+2)&&a.isDark(u,p+3)&&a.isDark(u,p+4)&&!a.isDark(u,p+5)&&a.isDark(u,p+6)&&(d+=40);for(let u=0;u<s;u+=1)for(let p=0;p<s-6;p+=1)a.isDark(p,u)&&!a.isDark(p+1,u)&&a.isDark(p+2,u)&&a.isDark(p+3,u)&&a.isDark(p+4,u)&&!a.isDark(p+5,u)&&a.isDark(p+6,u)&&(d+=40);let l=0;for(let u=0;u<s;u+=1)for(let p=0;p<s;p+=1)a.isDark(p,u)&&(l+=1);let c=Math.abs(100*l/s/s-50)/5;return d+=c*10,d},i})(),Z=(function(){let r=new Array(256),e=new Array(256);for(let o=0;o<8;o+=1)r[o]=1<<o;for(let o=8;o<256;o+=1)r[o]=r[o-4]^r[o-5]^r[o-6]^r[o-8];for(let o=0;o<255;o+=1)e[r[o]]=o;let t={};return t.glog=function(o){if(o<1)throw"glog("+o+")";return e[o]},t.gexp=function(o){for(;o<0;)o+=255;for(;o>=256;)o-=255;return r[o]},t})(),ge=function(r,e){if(typeof r.length>"u")throw r.length+"/"+e;let t=(function(){let i=0;for(;i<r.length&&r[i]==0;)i+=1;let n=new Array(r.length-i+e);for(let a=0;a<r.length-i;a+=1)n[a]=r[a+i];return n})(),o={};return o.getAt=function(i){return t[i]},o.getLength=function(){return t.length},o.multiply=function(i){let n=new Array(o.getLength()+i.getLength()-1);for(let a=0;a<o.getLength();a+=1)for(let s=0;s<i.getLength();s+=1)n[a+s]^=Z.gexp(Z.glog(o.getAt(a))+Z.glog(i.getAt(s)));return ge(n,0)},o.mod=function(i){if(o.getLength()-i.getLength()<0)return o;let n=Z.glog(o.getAt(0))-Z.glog(i.getAt(0)),a=new Array(o.getLength());for(let s=0;s<o.getLength();s+=1)a[s]=o.getAt(s);for(let s=0;s<i.getLength();s+=1)a[s]^=Z.gexp(Z.glog(i.getAt(s))+n);return ge(a,0).mod(i)},o},Qt=(function(){let r=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],e=function(i,n){let a={};return a.totalCount=i,a.dataCount=n,a},t={},o=function(i,n){switch(n){case me.L:return r[(i-1)*4+0];case me.M:return r[(i-1)*4+1];case me.Q:return r[(i-1)*4+2];case me.H:return r[(i-1)*4+3];default:return}};return t.getRSBlocks=function(i,n){let a=o(i,n);if(typeof a>"u")throw"bad rs block @ typeNumber:"+i+"/errorCorrectionLevel:"+n;let s=a.length/3,d=[];for(let l=0;l<s;l+=1){let c=a[l*3+0],u=a[l*3+1],p=a[l*3+2];for(let y=0;y<c;y+=1)d.push(e(u,p))}return d},t})(),Zt=function(){let r=[],e=0,t={};return t.getBuffer=function(){return r},t.getAt=function(o){let i=Math.floor(o/8);return(r[i]>>>7-o%8&1)==1},t.put=function(o,i){for(let n=0;n<i;n+=1)t.putBit((o>>>i-n-1&1)==1)},t.getLengthInBits=function(){return e},t.putBit=function(o){let i=Math.floor(e/8);r.length<=i&&r.push(0),o&&(r[i]|=128>>>e%8),e+=1},t},Co=function(r){let e=F.MODE_NUMBER,t=r,o={};o.getMode=function(){return e},o.getLength=function(a){return t.length},o.write=function(a){let s=t,d=0;for(;d+2<s.length;)a.put(i(s.substring(d,d+3)),10),d+=3;d<s.length&&(s.length-d==1?a.put(i(s.substring(d,d+1)),4):s.length-d==2&&a.put(i(s.substring(d,d+2)),7))};let i=function(a){let s=0;for(let d=0;d<a.length;d+=1)s=s*10+n(a.charAt(d));return s},n=function(a){if("0"<=a&&a<="9")return a.charCodeAt(0)-48;throw"illegal char :"+a};return o},Mo=function(r){let e=F.MODE_ALPHA_NUM,t=r,o={};o.getMode=function(){return e},o.getLength=function(n){return t.length},o.write=function(n){let a=t,s=0;for(;s+1<a.length;)n.put(i(a.charAt(s))*45+i(a.charAt(s+1)),11),s+=2;s<a.length&&n.put(i(a.charAt(s)),6)};let i=function(n){if("0"<=n&&n<="9")return n.charCodeAt(0)-48;if("A"<=n&&n<="Z")return n.charCodeAt(0)-65+10;switch(n){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+n}};return o},Do=function(r){let e=F.MODE_8BIT_BYTE,t=r,o=re.stringToBytes(r),i={};return i.getMode=function(){return e},i.getLength=function(n){return o.length},i.write=function(n){for(let a=0;a<o.length;a+=1)n.put(o[a],8)},i},Po=function(r){let e=F.MODE_KANJI,t=r,o=re.stringToBytes;(function(a,s){let d=o(a);if(d.length!=2||(d[0]<<8|d[1])!=s)throw"sjis not supported."})("友",38726);let i=o(r),n={};return n.getMode=function(){return e},n.getLength=function(a){return~~(i.length/2)},n.write=function(a){let s=i,d=0;for(;d+1<s.length;){let l=(255&s[d])<<8|255&s[d+1];if(33088<=l&&l<=40956)l-=33088;else if(57408<=l&&l<=60351)l-=49472;else throw"illegal char at "+(d+1)+"/"+l;l=(l>>>8&255)*192+(l&255),a.put(l,13),d+=2}if(d<s.length)throw"illegal char at "+(d+1)},n},Jt=function(){let r=[],e={};return e.writeByte=function(t){r.push(t&255)},e.writeShort=function(t){e.writeByte(t),e.writeByte(t>>>8)},e.writeBytes=function(t,o,i){o=o||0,i=i||t.length;for(let n=0;n<i;n+=1)e.writeByte(t[n+o])},e.writeString=function(t){for(let o=0;o<t.length;o+=1)e.writeByte(t.charCodeAt(o))},e.toByteArray=function(){return r},e.toString=function(){let t="";t+="[";for(let o=0;o<r.length;o+=1)o>0&&(t+=","),t+=r[o];return t+="]",t},e},No=function(){let r=0,e=0,t=0,o="",i={},n=function(s){o+=String.fromCharCode(a(s&63))},a=function(s){if(s<0)throw"n:"+s;if(s<26)return 65+s;if(s<52)return 97+(s-26);if(s<62)return 48+(s-52);if(s==62)return 43;if(s==63)return 47;throw"n:"+s};return i.writeByte=function(s){for(r=r<<8|s&255,e+=8,t+=1;e>=6;)n(r>>>e-6),e-=6},i.flush=function(){if(e>0&&(n(r<<6-e),r=0,e=0),t%3!=0){let s=3-t%3;for(let d=0;d<s;d+=1)o+="="}},i.toString=function(){return o},i},Io=function(r){let e=r,t=0,o=0,i=0,n={};n.read=function(){for(;i<8;){if(t>=e.length){if(i==0)return-1;throw"unexpected end of file./"+i}let d=e.charAt(t);if(t+=1,d=="=")return i=0,-1;if(d.match(/^\s$/))continue;o=o<<6|a(d.charCodeAt(0)),i+=6}let s=o>>>i-8&255;return i-=8,s};let a=function(s){if(65<=s&&s<=90)return s-65;if(97<=s&&s<=122)return s-97+26;if(48<=s&&s<=57)return s-48+52;if(s==43)return 62;if(s==47)return 63;throw"c:"+s};return n},Ho=function(r,e){let t=r,o=e,i=new Array(r*e),n={};n.setPixel=function(l,c,u){i[c*t+l]=u},n.write=function(l){l.writeString("GIF87a"),l.writeShort(t),l.writeShort(o),l.writeByte(128),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(255),l.writeByte(255),l.writeByte(255),l.writeString(","),l.writeShort(0),l.writeShort(0),l.writeShort(t),l.writeShort(o),l.writeByte(0);let c=2,u=s(c);l.writeByte(c);let p=0;for(;u.length-p>255;)l.writeByte(255),l.writeBytes(u,p,255),p+=255;l.writeByte(u.length-p),l.writeBytes(u,p,u.length-p),l.writeByte(0),l.writeString(";")};let a=function(l){let c=l,u=0,p=0,y={};return y.write=function(k,w){if(k>>>w)throw"length over";for(;u+w>=8;)c.writeByte(255&(k<<u|p)),w-=8-u,k>>>=8-u,p=0,u=0;p=k<<u|p,u=u+w},y.flush=function(){u>0&&c.writeByte(p)},y},s=function(l){let c=1<<l,u=(1<<l)+1,p=l+1,y=d();for(let f=0;f<c;f+=1)y.add(String.fromCharCode(f));y.add(String.fromCharCode(c)),y.add(String.fromCharCode(u));let k=Jt(),w=a(k);w.write(c,p);let P=0,L=String.fromCharCode(i[P]);for(P+=1;P<i.length;){let f=String.fromCharCode(i[P]);P+=1,y.contains(L+f)?L=L+f:(w.write(y.indexOf(L),p),y.size()<4095&&(y.size()==1<<p&&(p+=1),y.add(L+f)),L=f)}return w.write(y.indexOf(L),p),w.write(u,p),w.flush(),k.toByteArray()},d=function(){let l={},c=0,u={};return u.add=function(p){if(u.contains(p))throw"dup key:"+p;l[p]=c,c+=1},u.size=function(){return c},u.indexOf=function(p){return l[p]},u.contains=function(p){return typeof l[p]<"u"},u};return n},zo=function(r,e,t){let o=Ho(r,e);for(let s=0;s<e;s+=1)for(let d=0;d<r;d+=1)o.setPixel(d,s,t(d,s));let i=Jt();o.write(i);let n=No(),a=i.toByteArray();for(let s=0;s<a.length;s+=1)n.writeByte(a[s]);return n.flush(),"data:image/gif;base64,"+n},rt=re,ui=re.stringToBytes;rt.stringToBytes=r=>Array.from(new TextEncoder().encode(r));var Bo=2331;function eo(r){let e=r.trim();if(!e||new TextEncoder().encode(e).length>Bo)return null;try{let t=rt(0,"M");t.addData(e,"Byte"),t.make();let o=t.getModuleCount(),i=[];for(let n=0;n<o;n++){let a=[];for(let s=0;s<o;s++)a.push(t.isDark(n,s));i.push(a)}return i}catch{return null}}function to(r){let e=r.length,t=4,o=e+t*2,i=[];r.forEach((d,l)=>{let c=-1;for(let u=0;u<=e;u++){let p=u<e&&d[u];p&&c<0&&(c=u),!p&&c>=0&&(i.push(`M${c+t} ${l+t}h${u-c}v1h-${u-c}z`),c=-1)}});let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox",`0 0 ${o} ${o}`),n.setAttribute("shape-rendering","crispEdges"),n.setAttribute("role","img");let a=document.createElementNS("http://www.w3.org/2000/svg","rect");a.setAttribute("width",String(o)),a.setAttribute("height",String(o)),a.setAttribute("fill","#ffffff");let s=document.createElementNS("http://www.w3.org/2000/svg","path");return s.setAttribute("d",i.join("")),s.setAttribute("fill","#000000"),n.append(a,s),n}var ao=`
  <div class="layer layer-image">
    <img alt="" draggable="false" decoding="async" />
    <div class="placeholder">
      <ha-icon icon="mdi:image-plus-outline"></ha-icon>
      <strong></strong>
      <small></small>
    </div>
    <div class="title-overlay"></div>
    <div class="markers"></div>
    <div class="tag image-tag hidden"></div>
    <button class="camera hidden" type="button"><ha-icon icon="mdi:camera-plus-outline"></ha-icon></button>
    <input class="camera-input" type="file" accept="image/*" capture="environment" hidden />
    <div class="camera-status hidden"></div>
  </div>
  <div class="layer layer-note">
    <div class="note-header">
      <ha-icon icon="mdi:note-text-outline"></ha-icon>
      <span class="title"></span>
      <span class="tag note-tag hidden"></span>
      <button class="icon-button edit" type="button"><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
    </div>
    <div class="note-body"></div>
    <div class="history-panel hidden"></div>
    <div class="note-editor">
      <div class="md-toolbar-slot"></div>
      <textarea rows="4" spellcheck="true"></textarea>
      <div class="error-text"></div>
      <div class="actions">
        <span class="counter"></span>
        <button class="btn cancel" type="button"></button>
        <button class="btn primary save" type="button"></button>
      </div>
    </div>
    <div class="note-footer">
      <div class="note-meta"></div>
      <button class="icon-button history-button hidden" type="button"><ha-icon icon="mdi:history"></ha-icon></button>
      <button class="icon-button expand-button hidden" type="button"><ha-icon icon="mdi:arrow-expand"></ha-icon></button>
    </div>
  </div>
  <div class="layer layer-audio">
    <div class="note-header">
      <ha-icon icon="mdi:microphone-outline"></ha-icon>
      <span class="title audio-title"></span>
      <span class="tag audio-tag hidden"></span>
    </div>
    <div class="audio-body">
      <div class="audio-empty hidden"><strong></strong><small></small></div>
      <button class="audio-play" type="button"><ha-icon icon="mdi:play"></ha-icon></button>
      <div class="audio-progress"><div class="audio-bar"></div></div>
      <div class="audio-time">0:00</div>
    </div>
    <div class="audio-footer"><div class="audio-meta"></div></div>
    <button class="record hidden" type="button"><ha-icon icon="mdi:microphone-plus"></ha-icon></button>
    <div class="audio-status hidden"></div>
  </div>`,Ko=`
<style>${Ze}</style>
<ha-card>
  <div class="stage" tabindex="0" role="button">
    <div class="scene">
      <div class="face face-a current">${ao}</div>
      <div class="face face-b hidden-face">${ao}</div>
    </div>
    <div class="overlay">
      <button class="nav prev hidden" type="button"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
      <button class="nav next hidden" type="button"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
      <div class="dots hidden"></div>
      <div class="badge hidden"><ha-icon></ha-icon><span></span></div>
    </div>
  </div>
  <div class="sr-only live" aria-live="polite" aria-atomic="true"></div>
</ha-card>`;function ro(r){return r.startsWith($)}function st(r){let e=Math.max(0,Math.floor(r));return`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`}var $e=class extends HTMLElement{static getConfigElement(){return document.createElement(le)}static getStubConfig(){return{type:`custom:${O}`,title:"Pinboard",image:xt,note:`**Hello!** Tap the picture to read this note.

Markdown works here: lists, links, *emphasis*.`}}_root;_config;_rawConfig;_expandDialog;_expandedCard;_hass;_lang="en";_dark=typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches;_index=0;_current=0;_angle=0;_faceAngle=[0,0];_animTimer;_editing=!1;_saving=!1;_els;_tiles;_resolved=new Map;_mediaPending=!1;_refreshTimer;_autoTimer;_autoStepping=!1;_metaTimer;_resizeObserver;_gestures;_motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");_hoverQuery=window.matchMedia("(hover: hover)");_lastNote;_visible=[];_audio;_audioFace;_recorder;_recordStream;_recordTimer;_recordStart=0;_statusTimers=new Set;_templateText;_templateResult;_templateError="";_templateUnsub;_todoEntity="";_todoItems=[];_todoKey="";_todoUnsub;_todoBusy=new Set;_todoPendingDelete;_todoDragging=!1;_todoDeferred=!1;_calendars=new Map;_agendaShown="";_markdownReady=customElements.get("ha-markdown")!==void 0;constructor(){super(),this._root=this.attachShadow({mode:"open"}),this._ensureMarkdown()}connectedCallback(){this._motionQuery.addEventListener("change",this._onMotionChange),document.addEventListener("visibilitychange",this._onVisibilityChange),this._observeResize(),this._startTimers(),window.clearInterval(this._metaTimer),this._metaTimer=window.setInterval(()=>{this._refreshVisible(),this._renderMeta(),this._tickNote()},3e4)}disconnectedCallback(){this._motionQuery.removeEventListener("change",this._onMotionChange),document.removeEventListener("visibilitychange",this._onVisibilityChange),this._statusTimers.forEach(e=>window.clearTimeout(e)),this._statusTimers.clear(),this._resizeObserver?.disconnect(),this._resizeObserver=void 0,this._stopTimers(),window.clearTimeout(this._refreshTimer),window.clearTimeout(this._animTimer),window.clearInterval(this._metaTimer),this._metaTimer=void 0,this._commitTodoDelete(),this._unsubscribeTemplate(),this._unsubscribeTodo(),this._stopAudio(),this._stopRecording(!0),this._closeExpanded()}setConfig(e){if(Nt(e),this._rawConfig=e,this._closeExpanded(),this._config=Ht(e),this.toggleAttribute("dark",this._dark),this._stopTimers(),window.clearTimeout(this._animTimer),this._gestures?.destroy(),this._gestures=void 0,this._els=void 0,this._tiles=void 0,this._editing=!1,this._saving=!1,this._lastNote=void 0,this._resolved.clear(),this._unsubscribeTemplate(),this._unsubscribeTodo(),this._resetCalendar(),this._stopAudio(),this._visible=this._computeVisible(),this._config.layout==="grid"&&this._config.entries.length>1){this._buildTiles(e);return}this._build(),this._applyConfig(),this._index=this._startIndex(),this._current=0,this._resetPositions(),this._renderSlide(this._els.faces[0],this._slide),this._afterSlideChange(!1),this._observeResize(),this._startTimers()}set hass(e){let t=this._hass;this._hass=e;let o=He(e);o!==this._lang&&(this._lang=o,this._applyStrings());let i=e.themes?.darkMode??this._dark;if(i!==this._dark&&(this._dark=i,this.toggleAttribute("dark",i),this._els&&this._slide.kind!=="image"&&this._applyNoteColor(this._currentFace,this._slide)),this._expandedCard&&(this._expandedCard.hass=e),this._tiles){for(let n of this._tiles)n.hass=e;return}this._els&&(t&&!this._mediaPending&&!this._watchedChanged(t,e)||(this._mediaPending&&this._applyImage(this._currentFace,this._slide),this._visibilityChanged(t,e)&&this._refreshVisible(),this._applyHass()))}_watchedChanged(e,t){if(e.states===t.states)return!1;let o=this._slide,i=[o.note_entity,o.image_entity,o.audio_entity,o.todo_entity,o.qr_entity,o.countdown_entity,...o.calendar_entity,...o.markers.map(n=>n.entity)];for(let n of this._config?.slides??[])for(let a of n.visible)i.push(a.entity??"");return i.some(n=>n&&e.states[n]!==t.states[n])}_visibilityChanged(e,t){let o=this._config;return o?o.slides.some(i=>i.visible.some(n=>n.entity&&(!e||e.states[n.entity]!==t.states[n.entity]))):!1}get hass(){return this._hass}getCardSize(){return 4}getGridOptions(){if(this._tiles){let e=this._config?.columns||Math.min(this._tiles.length,2),t=Math.ceil(this._tiles.length/e);return{columns:12,rows:4*t,min_columns:6,min_rows:2*t}}return{columns:6,rows:4,min_columns:4,min_rows:2}}flip(e){if(this._tiles){for(let t of this._tiles)t.flip(e);return}if(!(!this._config||this._editing)){if(e){let t=this._slides().findIndex(o=>o.kind===e);t>=0&&t!==this._index&&this._go(t,t>this._index?1:-1,!0);return}this.goTo("next")}}goTo(e){if(!this._config||this._editing||this._tiles)return;let o=this._slides().length;if(o<2)return;let i,n=1;e==="next"?i=(this._index+1)%o:e==="prev"?(i=(this._index-1+o)%o,n=-1):(i=(Math.trunc(e)%o+o)%o,n=i>=this._index?1:-1),i!==this._index&&(this._go(i,n,!0),this._restartTimers())}get slide(){return this._slide}_slides(){return this._visible}_computeVisible(){let e=this._config;if(!e)return[];let t=new Date,o=this._hass?.states,i=e.slides.filter(n=>!(e.expired_slides==="hide"&&n.expires&&Ue(n.expires,t))&&Gt(n.starts,t)&&It(n.visible,o,t));return i.length>0?i:e.slides.slice(0,1)}_refreshVisible(){if(!this._config||!this._els||this._editing)return;let t=this._visible,o=this._computeVisible();if(!(t.length===o.length&&t.every((n,a)=>n===o[a]))){let n=t[this._index];this._visible=o;let a=Math.max(0,o.indexOf(n));this._index=Math.min(a,o.length-1),this._buildDots(),this._renderSlide(this._currentFace,this._slide),this._afterSlideChange(!1);return}this._slide.expires&&this._applyExpiry(this._currentFace,this._slide)}get _slide(){let e=this._slides();return e[Math.min(this._index,e.length-1)]}get _currentFace(){return this._els.faces[this._current]}_startIndex(){let e=this._config;if(!e)return 0;if(e.default_side==="note"){let t=this._slides().findIndex(o=>o.kind==="note");if(t>=0)return t}return 0}_buildTiles(e){let t=this._config;if(!t)return;this._root.innerHTML=`<style>${Ze}</style><ha-card class="tiles-card"><div class="tiles-header hidden"></div><div class="tiles"></div></ha-card>`;let o=this._root.querySelector(".tiles-header"),i=this._root.querySelector(".tiles");if(!o||!i)return;t.title&&t.show_title&&(o.textContent=t.title,o.classList.remove("hidden")),i.style.setProperty("--pinboard-tile-min",`${150}px`),t.columns>0&&(i.classList.add("fixed-columns"),i.style.setProperty("--pinboard-columns",String(t.columns)));let n={...e};for(let a of["slides","images","layout","columns",...Object.keys(t.entries[0]??{})])delete n[a];this._tiles=t.entries.map(a=>{let s=document.createElement(O),d=a;return s.setConfig({...n,...d,type:e.type,layout:"stack"}),this._hass&&(s.hass=this._hass),i.append(s),s})}_build(){this._root.innerHTML=Ko;let e=(i,n)=>{let a=i.querySelector(n);if(!a)throw new Error(`Pinboard: missing element ${n}`);return a},t=i=>({el:i,img:e(i,"img"),placeholder:e(i,".placeholder"),placeholderTitle:e(i,".placeholder strong"),placeholderHelp:e(i,".placeholder small"),placeholderIcon:e(i,".placeholder ha-icon"),titleOverlay:e(i,".title-overlay"),imageTag:e(i,".image-tag"),markers:e(i,".markers"),camera:e(i,".camera"),cameraInput:e(i,".camera-input"),cameraStatus:e(i,".camera-status"),noteLayer:e(i,".layer-note"),noteHeader:e(i,".note-header"),noteTitle:e(i,".note-header .title"),noteTag:e(i,".note-tag"),editButton:e(i,".edit"),noteBody:e(i,".note-body"),noteFooter:e(i,".note-footer"),noteMeta:e(i,".note-meta"),historyButton:e(i,".history-button"),expandButton:e(i,".expand-button"),historyPanel:e(i,".history-panel"),toolbarSlot:e(i,".md-toolbar-slot"),noteEditor:e(i,".note-editor"),textarea:e(i,"textarea"),errorText:e(i,".error-text"),counter:e(i,".counter"),saveButton:e(i,".save"),cancelButton:e(i,".cancel"),src:"",failed:!1,resolveToken:0,entityValue:"",markerStates:"",audioLayer:e(i,".layer-audio"),audioTitle:e(i,".audio-title"),audioTag:e(i,".audio-tag"),audioPlay:e(i,".audio-play"),audioPlayIcon:e(i,".audio-play ha-icon"),audioProgress:e(i,".audio-progress"),audioBar:e(i,".audio-bar"),audioTime:e(i,".audio-time"),audioEmpty:e(i,".audio-empty"),audioEmptyTitle:e(i,".audio-empty strong"),audioEmptyHelp:e(i,".audio-empty small"),audioMeta:e(i,".audio-meta"),record:e(i,".record"),recordStatus:e(i,".audio-status"),audioSrc:"",audioFailed:!1,audioEntityValue:""});this._els={card:e(this._root,"ha-card"),stage:e(this._root,".stage"),scene:e(this._root,".scene"),faces:[t(e(this._root,".face-a")),t(e(this._root,".face-b"))],prev:e(this._root,".nav.prev"),next:e(this._root,".nav.next"),dots:e(this._root,".dots"),badge:e(this._root,".badge"),badgeIcon:e(this._root,".badge ha-icon"),badgeLabel:e(this._root,".badge span"),live:e(this._root,".live")};let o=this._els;this._gestures=new Le(o.stage,i=>{this._handleGesture(i)},{holdDelay:bt,doubleTapWindow:yt,swipeThreshold:vt,captureTouch:()=>!!this._config?.swipe&&this._slides().length>1&&!this._editing,hasDoubleTap:()=>(this._slide?.double_tap_action??this._config?.double_tap_action)?.action!=="none",enabled:i=>this._gestureAllowed(i),onSwipe:i=>this._onSwipe(i)}),o.stage.addEventListener("keydown",this._onStageKeydown),o.stage.addEventListener("mouseenter",this._onMouseEnter),o.stage.addEventListener("mouseleave",this._onMouseLeave),o.prev.addEventListener("click",i=>{i.stopPropagation(),this.goTo("prev")}),o.next.addEventListener("click",i=>{i.stopPropagation(),this.goTo("next")});for(let i of o.faces)i.img.addEventListener("error",()=>this._onImageError(i)),i.img.addEventListener("load",()=>this._onImageLoad(i)),i.camera.addEventListener("click",n=>{n.stopPropagation(),i.cameraInput.click()}),i.cameraInput.addEventListener("change",()=>{let n=i.cameraInput.files?.[0];i.cameraInput.value="",n&&this._uploadPhoto(i,n)}),i.audioPlay.addEventListener("click",n=>{n.stopPropagation(),this._togglePlay(i)}),i.audioProgress.addEventListener("click",n=>{n.stopPropagation(),this._seek(i,n)}),i.record.addEventListener("click",n=>{n.stopPropagation(),this._toggleRecord(i)}),i.editButton.addEventListener("click",n=>{n.stopPropagation(),i===this._currentFace&&this._startEdit()}),i.noteEditor.addEventListener("click",n=>n.stopPropagation()),i.noteEditor.addEventListener("keydown",n=>n.stopPropagation()),i.textarea.addEventListener("input",()=>this._updateCounter()),i.textarea.addEventListener("keydown",n=>{n.key==="Escape"?(n.preventDefault(),this._cancelEdit()):n.key==="Enter"&&(n.ctrlKey||n.metaKey)&&(n.preventDefault(),this._saveEdit())}),i.cancelButton.addEventListener("click",()=>this._cancelEdit()),i.saveButton.addEventListener("click",()=>{this._saveEdit()}),i.historyButton.addEventListener("click",n=>{n.stopPropagation(),this._toggleHistory(i)}),i.expandButton.addEventListener("click",n=>{n.stopPropagation(),this.expand()}),i.noteBody.addEventListener("scroll",()=>this._updateScrollState(i),{passive:!0});this._buildDots(),this._applyStrings()}_buildDots(){let e=this._els,t=this._config;if(!e||!t)return;let o=this._slides().length,i=o>2&&t.show_navigation;if(e.dots.replaceChildren(),e.dots.classList.toggle("hidden",!i),e.prev.classList.toggle("hidden",!i),e.next.classList.toggle("hidden",!i),e.stage.classList.toggle("with-dots",i),!!i)for(let n=0;n<o;n++){let a=document.createElement("button");a.type="button",a.addEventListener("click",s=>{s.stopPropagation(),this.goTo(n)}),e.dots.append(a)}}_applyConfig(){let e=this._els,t=this._config;if(!e||!t)return;let o=pe(t.aspect_ratio);e.stage.classList.toggle("natural",o===null),e.stage.classList.toggle("ratio",o!==null),o!==null?e.stage.style.setProperty("--pinboard-aspect",String(o)):e.stage.style.removeProperty("--pinboard-aspect"),this.style.setProperty("--pinboard-fit",t.image_fit),e.stage.classList.toggle("hover-flip",t.hover_flip),e.stage.classList.toggle("ken-burns",t.ken_burns&&!this._motionQuery.matches),e.badge.classList.toggle("hidden",!t.show_hint||this._slides().length<2),this._applyMode()}_durationMs(){let e=this._config;return e?this._motionQuery.matches?Math.min(e.duration,200):e.duration:0}_mode(){let e=this._config;return e?this._motionQuery.matches&&e.transition!=="none"?"fade":e.transition:"flip"}_applyMode(){let e=this._els,t=this._config;!e||!t||(this.style.setProperty("--pinboard-duration",`${this._durationMs()}ms`),e.scene.classList.remove("mode-flip","mode-fade","mode-slide","mode-cube","mode-none"),e.scene.classList.add(`mode-${this._mode()}`),this._resetPositions())}_applyStrings(){let e=this._els;if(!e)return;let t=o=>A(this._lang,o);for(let o of e.faces)o.editButton.title=t("editNote"),o.editButton.setAttribute("aria-label",t("editNote")),o.historyButton.title=t("history"),o.historyButton.setAttribute("aria-label",t("history")),o.expandButton.title=t("expand"),o.expandButton.setAttribute("aria-label",t("expand")),o.toolbarSlot.replaceChildren(_e(o.textarea,t)),o.cancelButton.textContent=t("cancel"),o.saveButton.textContent=this._saving?t("saving"):t("save");e.prev.title=t("previousPicture"),e.prev.setAttribute("aria-label",t("previousPicture")),e.next.title=t("nextPicture"),e.next.setAttribute("aria-label",t("nextPicture")),this._config&&(this._lastNote=void 0,this._renderSlide(this._currentFace,this._slide),this._afterSlideChange(!1))}_rot(){return this._config?.direction==="vertical"?"rotateX":"rotateY"}_depth(){let e=this._els;if(!e)return 150;let t=e.stage.getBoundingClientRect(),o=this._config?.direction==="vertical"?t.height:t.width;return o>0?o/2:150}_faceTransform(e){let t=this._mode(),o=this._config?.direction==="vertical"?-1:1;return t==="flip"?`${this._rot()}(${o*e}deg)`:t==="cube"?`${this._rot()}(${o*e}deg) translateZ(${this._depth()}px)`:""}_sceneTransform(e){let t=this._mode(),o=this._config?.direction==="vertical"?-1:1;return t==="flip"?`${this._rot()}(${-o*e}deg)`:t==="cube"?`translateZ(${-this._depth()}px) ${this._rot()}(${-o*e}deg)`:""}_resetPositions(){let e=this._els;e&&(window.clearTimeout(this._animTimer),this._angle=0,this._faceAngle=[0,0],e.scene.classList.add("no-transition"),e.scene.style.transform=this._sceneTransform(0),e.faces.forEach((t,o)=>{t.el.style.transform=this._faceTransform(0),t.el.style.opacity="";let i=o===this._current;t.el.classList.toggle("current",i),t.el.classList.toggle("hidden-face",!i)}),e.scene.offsetWidth,e.scene.classList.remove("no-transition"))}_go(e,t,o){let i=this._els,n=this._config;if(!i||!n||this._editing)return;let a=this._slides()[e];if(!a)return;let s=this._current,d=s===0?1:0,l=i.faces[s],c=i.faces[d],u=o?this._mode():"none",p=this._durationMs();window.clearTimeout(this._animTimer),this._stopAudio(),this._index=e,this._lastNote=void 0,this._renderSlide(c,a),c.el.classList.remove("hidden-face"),c.el.classList.add("current"),l.el.classList.remove("current");let y=n.direction==="vertical"?"translateY":"translateX";switch(u){case"flip":case"cube":{this._angle+=t*(u==="flip"?180:90),this._faceAngle[d]=this._angle,c.el.style.transform=this._faceTransform(this._angle),i.scene.style.transform=this._sceneTransform(this._angle);break}case"slide":{i.scene.classList.add("no-transition"),c.el.style.transform=`${y}(${t*100}%)`,l.el.style.transform=`${y}(0)`,i.scene.offsetWidth,i.scene.classList.remove("no-transition"),c.el.style.transform=`${y}(0)`,l.el.style.transform=`${y}(${-t*100}%)`;break}case"fade":{i.scene.classList.add("no-transition"),c.el.style.opacity="0",l.el.style.opacity="1",i.scene.offsetWidth,i.scene.classList.remove("no-transition"),c.el.style.opacity="1",l.el.style.opacity="0";break}default:{this._current=d,this._resetPositions();break}}this._current=d,this._lastNote=a.kind==="note"?this._noteSource(a):void 0,u!=="none"&&(this._animTimer=window.setTimeout(()=>{l.el.classList.add("hidden-face"),this._updateScrollState(c)},p)),this._afterSlideChange(!0)}_afterSlideChange(e){let t=this._els,o=this._config;if(!t||!o)return;let i=this._slide,n=this._slides().length;t.stage.classList.toggle("kind-note",i.kind!=="image"),Array.from(t.dots.children).forEach((c,u)=>c.classList.toggle("active",u===this._index));let a=this._slides()[(this._index+1)%n],s=(c,u)=>A(this._lang,c,u);a&&n>1&&(t.badgeIcon.setAttribute("icon",a.kind==="note"?"mdi:note-text-outline":a.kind==="audio"?"mdi:microphone-outline":"mdi:image-outline"),t.badgeLabel.textContent=s(a.kind==="note"?"note":a.kind==="audio"?"audio":"photo"));let d=[],l=i.title||o.title;if(l&&d.push(l),n>1&&d.push(s("slide",{index:this._index+1,total:n})),a&&n>1&&d.push(s(a.kind==="note"?"showNote":a.kind==="audio"?"showAudio":"showPhoto")),t.stage.setAttribute("aria-label",d.join(" – ")),e&&n>1&&!this._autoStepping&&(t.live.textContent=[l,s("slide",{index:this._index+1,total:n})].filter(Boolean).join(" – ")),t.stage.setAttribute("aria-pressed",String(i.kind==="note")),this._updateScrollState(this._currentFace),e){let c={index:this._index,kind:i.kind,side:i.kind};this.dispatchEvent(new CustomEvent("pinboard-slide",{detail:c,bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent("pinboard-flip",{detail:c,bubbles:!0,composed:!0}))}}_onSwipe(e){!this._config?.swipe||this._slides().length<2||this._editing||this.goTo(e==="left"?"next":"prev")}_renderSlide(e,t){let o=this._config;if(!o)return;e.el.classList.toggle("kind-image",t.kind==="image"),e.el.classList.toggle("kind-note",t.kind==="note"),e.el.classList.toggle("kind-audio",t.kind==="audio");let i=t.title||o.title;if(t.kind==="audio")e.audioTitle.textContent=i||A(this._lang,"audio"),this._applyNoteColor(e,t),this._applyAudio(e,t),e.record.classList.toggle("hidden",!this._recordAllowed(t)),e.record.title=A(this._lang,"record"),e.record.setAttribute("aria-label",A(this._lang,"record")),this._renderAudioMeta(e,t);else if(t.kind==="image")e.titleOverlay.textContent=i,e.titleOverlay.classList.toggle("hidden",!(o.show_title&&i)),this._applyImage(e,t),this._renderMarkers(e,t),e.camera.classList.toggle("hidden",!this._cameraAllowed(t)),e.camera.title=A(this._lang,"takePhoto"),e.camera.setAttribute("aria-label",A(this._lang,"takePhoto"));else{this._applyNoteTitle(e,t),this._applyNoteColor(e,t),this._ensureTemplate(t),this._ensureTodo(t),this._ensureCalendar(t);let n=this._noteSource(t);e===this._currentFace&&(this._lastNote=n),e.editButton.classList.toggle("hidden",!n.editable),this._closeHistory(e),e.historyButton.classList.toggle("hidden",!this._historyAllowed(n)),this._renderNote(e,n),this._renderMetaFor(e,n)}this._applyExpiry(e,t)}_historyAllowed(e){return!!this._config?.show_history&&!!e.entityId&&!e.todo&&!!this._hass}_closeHistory(e){e.historyPanel.classList.add("hidden"),e.historyPanel.replaceChildren(),e.noteBody.style.display="",e.historyButton.classList.remove("active")}async _toggleHistory(e){let t=this._hass,o=this._lastNote??this._noteSource(this._slide);if(!t||!o.entityId||this._editing)return;if(!e.historyPanel.classList.contains("hidden")){this._closeHistory(e);return}let i=l=>A(this._lang,l);e.noteBody.style.display="none",e.historyPanel.classList.remove("hidden"),e.historyButton.classList.add("active"),e.historyPanel.textContent=i("historyLoading");let n=new Date(Date.now()-720*3600*1e3).toISOString(),a=[];try{let l=await t.callWS({type:"logbook/get_events",start_time:n,entity_ids:[o.entityId]});a=Array.isArray(l)?l:[]}catch(l){console.warn("Pinboard: could not load the history",l)}if(e.historyPanel.classList.contains("hidden"))return;let s=new Map;for(let l of Object.values(t.states))l.entity_id.startsWith("person.")&&typeof l.attributes.user_id=="string"&&s.set(l.attributes.user_id,l.attributes.friendly_name??l.entity_id);let d=a.filter(l=>l.entity_id===o.entityId&&typeof l.state=="string"&&l.state!=="unknown").sort((l,c)=>c.when-l.when).filter((l,c,u)=>c===0||l.state!==u[c-1].state).slice(0,15);if(e.historyPanel.replaceChildren(),!d.length){let l=document.createElement("div");l.className="history-empty",l.textContent=i("historyEmpty"),e.historyPanel.append(l);return}for(let l of d){let c=document.createElement("div");c.className="history-row";let u=document.createElement("div");u.className="history-meta";let p=l.context_user_id?s.get(l.context_user_id)??l.context_user_id:i("historyUnknownUser");u.textContent=`${Be(new Date(l.when*1e3),this._lang)} · ${p}`;let y=document.createElement("div");y.className="history-text",y.textContent=l.state??"",c.append(u,y),e.historyPanel.append(c)}}_applyNoteTitle(e,t){let o=t.title||this._config?.title||"",i=t.todo_entity||(t.calendar_entity.length===1?t.calendar_entity[0]:"")||t.countdown_entity,n=i?this._hass?.states[i]?.attributes.friendly_name:void 0;e.noteTitle.textContent=o||n||A(this._lang,"note"),e.noteHeader.classList.toggle("no-title",!o&&!n)}_applyNoteColor(e,t){let o=this._config,i=this._dark,n=at(t.color,i),a=o?.note_style==="sticky";e.el.classList.toggle("sticky",a);let s=a?at(o?.sticky_color??"",i):null,d=Xt(t.text_color,n??s??(a?i?nt.dark:nt.light:null)),l=n??s;l?e.el.style.setProperty("--pinboard-note-background",l):e.el.style.removeProperty("--pinboard-note-background"),e.el.classList.toggle("tinted",!!n),d?e.el.style.setProperty("--pinboard-note-text",d):e.el.style.removeProperty("--pinboard-note-text"),e.el.classList.toggle("custom-text",!!t.text_color.trim())}_applyExpiry(e,t){let i=!!t.expires&&Ue(t.expires)&&this._config?.expired_slides!=="hide";e.el.classList.toggle("expired",i);let n=i?A(this._lang,"expired"):"";e.noteTag.textContent=n,e.noteTag.classList.toggle("hidden",!i),e.audioTag.textContent=n,e.audioTag.classList.toggle("hidden",!i),e.imageTag.textContent=n,e.imageTag.classList.toggle("hidden",!i)}_ensureTemplate(e){let t=this._rawNoteText(e);if(!it(t)||!this._hass?.connection){this._templateText!==void 0&&this._unsubscribeTemplate();return}if(t===this._templateText)return;this._unsubscribeTemplate(),this._templateText=t,this._templateResult=void 0,this._templateError="";let o=this._hass.connection;this._templateUnsub=o.subscribeMessage(i=>{this._templateText===t&&(i.error!==void 0?this._templateError=String(i.error):(this._templateError="",this._templateResult=typeof i.result=="string"?i.result:JSON.stringify(i.result)),this._lastNote=void 0,this._applyHass())},{type:"render_template",template:t,timeout:3,report_errors:!0}),this._templateUnsub.catch(()=>{this._templateText===t&&(this._templateError="subscribe failed",this._lastNote=void 0,this._applyHass())})}_unsubscribeTemplate(){let e=this._templateUnsub;this._templateUnsub=void 0,this._templateText=void 0,this._templateResult=void 0,this._templateError="",e&&e.then(t=>t()).catch(()=>{})}_rawNoteText(e){if(!e.note_entity)return e.note;let t=this._hass?.states[e.note_entity];if(!t)return"";if(e.note_attribute){let o=t.attributes[e.note_attribute];return o==null?"":typeof o=="string"?o:JSON.stringify(o)}return t.state==="unknown"||t.state==="unavailable"?"":t.state}_imageSourceFromEntity(e){if(!e.image_entity||!this._hass)return;let t=this._hass.states[e.image_entity];if(!t)return;let o=e.image_entity.split(".")[0];if(Te.includes(o)){let n=t.state.trim();return n&&n!=="unknown"&&n!=="unavailable"?n:void 0}let i=t.attributes.entity_picture;if(!(typeof i!="string"||!i)){if(o==="image"||o==="camera"){let n=i.includes("?")?"&":"?";return`${i}${n}state=${encodeURIComponent(t.state)}`}return i}}_cameraAllowed(e){return!this._config?.show_camera||!e.image_entity||!this._hass?!1:Te.includes(e.image_entity.split(".")[0])}_applyImage(e,t){let o=++e.resolveToken;this._mediaPending=!1;let i=t.image_entity?this._imageSourceFromEntity(t):t.image;if(!i){this._setImage(e,"",!1);return}let n=typeof i=="string"?ro(i)?i:void 0:i.media_content_id;if(!n){this._setImage(e,i,!1);return}let a=this._resolved.get(n);if(a&&!a.failed&&a.expiresAt>Date.now()){this._setImage(e,a.url,!1),this._scheduleRefresh(a.expiresAt);return}if(!this._hass){this._mediaPending=!0,this._setImage(e,"",!1);return}this._hass.callWS({type:"media_source/resolve_media",media_content_id:n,expires:86400}).then(s=>{let d=Date.now()+858e5;this._resolved.set(n,{url:s.url,failed:!1,expiresAt:d}),o===e.resolveToken&&(this._setImage(e,s.url,!1),this._scheduleRefresh(d))}).catch(()=>{this._resolved.set(n,{url:"",failed:!0,expiresAt:0}),o===e.resolveToken&&this._setImage(e,"",!0)})}_scheduleRefresh(e){window.clearTimeout(this._refreshTimer);let t=Math.max(1e3,e-Date.now());this._refreshTimer=window.setTimeout(()=>{this._els&&this._slide.kind==="image"&&this._applyImage(this._currentFace,this._slide)},t)}_setImage(e,t,o){if(t===e.src&&o===e.failed){this._updatePlaceholder(e);return}e.src=t,e.failed=o,t?e.img.src=t:e.img.removeAttribute("src"),this._updatePlaceholder(e)}_updatePlaceholder(e){let t=!!e.src&&!e.failed;e.placeholder.classList.toggle("hidden",t),e.img.classList.toggle("hidden",!t);let o=i=>A(this._lang,i);e.failed?(e.placeholderIcon.setAttribute("icon","mdi:image-broken-variant"),e.placeholderTitle.textContent=o("imageError"),e.placeholderHelp.textContent=""):(e.placeholderIcon.setAttribute("icon","mdi:image-plus-outline"),e.placeholderTitle.textContent=o("noImage"),e.placeholderHelp.textContent=o("noImageHelp"))}_onImageError(e){e.img.getAttribute("src")&&(e.failed=!0,this._updatePlaceholder(e))}_onImageLoad(e){e.failed=!1,this._updatePlaceholder(e),this._updateDepth()}_renderMarkers(e,t){e.markers.replaceChildren(),e.markerStates=t.markers.map(o=>o.entity?this._hass?.states[o.entity]?.state??"":"").join("|"),t.markers.forEach((o,i)=>{let n=document.createElement("div");n.className="marker",n.style.left=`${o.x}%`,n.style.top=`${o.y}%`,o.y<22&&n.classList.add("below"),o.x>70?n.classList.add("align-right"):o.x<30&&n.classList.add("align-left");let a=document.createElement("button");if(a.type="button",a.className="pin",o.icon){let c=document.createElement("ha-icon");c.setAttribute("icon",o.icon),a.append(c)}else a.textContent=String(i+1);let s=o.entity?this._hass?.states[o.entity]:void 0,d=[];if(o.label&&d.push(o.label),o.entity){let c=s?.attributes.friendly_name??o.entity,u=s?.attributes.unit_of_measurement??"";d.push(s?`${o.label?"":`${c}: `}${s.state}${u?` ${u}`:""}`:c)}let l=d.join(" · ");if(a.setAttribute("aria-label",l||`${i+1}`),a.addEventListener("click",c=>{c.stopPropagation();let u=n.classList.contains("open");e.markers.querySelectorAll(".marker.open").forEach(p=>p.classList.remove("open")),!u&&l&&n.classList.add("open")}),n.append(a),l){let c=document.createElement("button");c.type="button",c.className="marker-label",c.textContent=l,c.addEventListener("click",u=>{u.stopPropagation(),o.entity?this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:o.entity},bubbles:!0,composed:!0})):n.classList.remove("open")}),n.append(c)}e.markers.append(n)})}async _uploadPhoto(e,t){let o=this._config,i=this._slide,n=this._hass;if(!o||!n||!this._cameraAllowed(i))return;let a=s=>A(this._lang,s);e.cameraStatus.textContent=a("uploading"),e.cameraStatus.classList.remove("hidden","error"),e.camera.disabled=!0;try{let s=await Oe(n,t,{target:o.upload_target,folder:o.upload_folder,maxSize:o.upload_max_size,cropAspect:o.upload_crop?pe(o.aspect_ratio)??void 0:void 0}),d=i.image_entity.split(".")[0];await n.callService(d,"set_value",{entity_id:i.image_entity,value:s}),e.cameraStatus.classList.add("hidden")}catch(s){let d=s instanceof U?s.code:"network",l=d==="too_large"?a("uploadTooLarge"):d==="forbidden"?a("uploadForbidden"):s?.message??"";e.cameraStatus.textContent=`${a("uploadFailed")}${l?`: ${l}`:""}`,e.cameraStatus.classList.add("error"),this._hideLater(()=>e.cameraStatus.classList.add("hidden"),6e3)}finally{e.camera.disabled=!1}}_audioSourceFromEntity(e){if(!e.audio_entity||!this._hass)return;let t=this._hass.states[e.audio_entity];if(!t)return;let o=t.state.trim();return o&&o!=="unknown"&&o!=="unavailable"?o:void 0}_recordAllowed(e){return!this._config?.show_record||!e.audio_entity||!this._hass?!1:Te.includes(e.audio_entity.split(".")[0])}_applyAudio(e,t){let o=++e.resolveToken,i=t.audio_entity?this._audioSourceFromEntity(t):t.audio;if(!i){this._setAudio(e,"",!1);return}let n=typeof i=="string"?ro(i)?i:void 0:i.media_content_id;if(!n){this._setAudio(e,i,!1);return}let a=this._resolved.get(n);if(a&&!a.failed&&a.expiresAt>Date.now()){this._setAudio(e,a.url,!1);return}if(!this._hass){this._setAudio(e,"",!1);return}this._hass.callWS({type:"media_source/resolve_media",media_content_id:n,expires:86400}).then(s=>{this._resolved.set(n,{url:s.url,failed:!1,expiresAt:Date.now()+858e5}),o===e.resolveToken&&this._setAudio(e,s.url,!1)}).catch(()=>{o===e.resolveToken&&this._setAudio(e,"",!0)})}_setAudio(e,t,o){this._audioFace===e&&this._audio&&t!==e.audioSrc&&this._stopAudio(),e.audioSrc=t,e.audioFailed=o;let i=a=>A(this._lang,a),n=!!t&&!o;e.audioEmpty.classList.toggle("hidden",n),e.audioPlay.classList.toggle("hidden",!n),e.audioProgress.classList.toggle("hidden",!n),e.audioTime.classList.toggle("hidden",!n),e.audioEmptyTitle.textContent=i(o?"audioError":"noAudio"),e.audioEmptyHelp.textContent=o?"":i("noAudioHelp"),e.audioBar.style.width="0%",e.audioTime.textContent="0:00",e.audioPlayIcon.setAttribute("icon","mdi:play")}_renderAudioMeta(e,t){if(e.audioMeta.textContent="",!t.audio_entity||!this._config?.show_updated)return;let o=this._hass?.states[t.audio_entity];o?.last_changed&&(e.audioMeta.textContent=A(this._lang,"updated",{time:Be(new Date(o.last_changed),this._lang)}))}_ensureAudio(){if(this._audio)return this._audio;let e=new Audio;return e.preload="metadata",e.addEventListener("timeupdate",()=>this._updateAudioTime()),e.addEventListener("durationchange",()=>this._updateAudioTime()),e.addEventListener("ended",()=>{this._audioFace?.audioPlayIcon.setAttribute("icon","mdi:play"),this._updateAudioTime()}),e.addEventListener("pause",()=>this._audioFace?.audioPlayIcon.setAttribute("icon","mdi:play")),e.addEventListener("play",()=>this._audioFace?.audioPlayIcon.setAttribute("icon","mdi:pause")),e.addEventListener("error",()=>{this._audioFace&&this._setAudio(this._audioFace,this._audioFace.audioSrc,!0)}),this._audio=e,e}async _togglePlay(e){if(!e.audioSrc)return;let t=this._ensureAudio();(this._audioFace!==e||t.getAttribute("src")!==e.audioSrc)&&(t.pause(),this._audioFace=e,t.setAttribute("src",e.audioSrc),t.load());try{t.paused?await t.play():t.pause()}catch(o){console.warn("Pinboard: playback failed",o)}}_seek(e,t){let o=this._audio;if(!o||this._audioFace!==e||!Number.isFinite(o.duration))return;let i=e.audioProgress.getBoundingClientRect(),n=Math.min(1,Math.max(0,(t.clientX-i.left)/i.width));o.currentTime=n*o.duration,this._updateAudioTime()}_updateAudioTime(){let e=this._audio,t=this._audioFace;if(!e||!t)return;let o=Number.isFinite(e.duration)?e.duration:0,i=o>0?e.currentTime/o:0;t.audioBar.style.width=`${Math.round(i*1e3)/10}%`,t.audioTime.textContent=o>0?`${st(e.currentTime)} / ${st(o)}`:st(e.currentTime)}_stopAudio(){let e=this._audio;if(e){e.pause(),this._audioFace&&(this._audioFace.audioPlayIcon.setAttribute("icon","mdi:play"),this._audioFace.audioBar.style.width="0%");try{e.currentTime=0}catch{}}}async _toggleRecord(e){if(this._recorder){this._stopRecording(!1);return}let t=this._slide,o=this._hass,i=this._config;if(!i||!o||!this._recordAllowed(t))return;let n=(p,y)=>A(this._lang,p,y),a=(p,y=!1)=>{e.recordStatus.textContent=p,e.recordStatus.classList.toggle("error",y),e.recordStatus.classList.remove("hidden")},s=window.MediaRecorder;if(!s||!navigator.mediaDevices?.getUserMedia){a(n("micUnsupported"),!0),this._hideLater(()=>e.recordStatus.classList.add("hidden"),5e3);return}let d;try{d=await navigator.mediaDevices.getUserMedia({audio:!0})}catch{a(n("micDenied"),!0),this._hideLater(()=>e.recordStatus.classList.add("hidden"),5e3);return}this._stopAudio();let l=Fe(),c=l?new s(d,{mimeType:l}):new s(d),u=[];c.addEventListener("dataavailable",p=>{p.data.size>0&&u.push(p.data)}),c.addEventListener("stop",()=>{if(d.getTracks().forEach(y=>y.stop()),window.clearInterval(this._recordTimer),this._recordTimer=void 0,this._recorder=void 0,this._recordStream=void 0,e.record.classList.remove("active"),e.record.title=n("record"),!u.length){e.recordStatus.classList.add("hidden");return}let p=new Blob(u,{type:c.mimeType||l||"audio/webm"});a(n("uploading")),e.record.disabled=!0,Re(o,p,i.upload_folder,`memo-${Date.now()}`).then(async y=>{let k=t.audio_entity.split(".")[0];await o.callService(k,"set_value",{entity_id:t.audio_entity,value:y}),e.recordStatus.classList.add("hidden")}).catch(y=>{let k=y instanceof U?y.code:"network",w=k==="too_large"?n("uploadTooLarge"):k==="forbidden"?n("uploadForbidden"):y?.message??"";a(`${n("uploadFailed")}${w?`: ${w}`:""}`,!0),this._hideLater(()=>e.recordStatus.classList.add("hidden"),6e3)}).finally(()=>{e.record.disabled=!1})}),this._recorder=c,this._recordStream=d,this._recordStart=Date.now(),c.start(),e.record.classList.add("active"),e.record.title=n("stopRecording"),a(n("recording",{seconds:0})),this._recordTimer=window.setInterval(()=>{let p=Math.round((Date.now()-this._recordStart)/1e3);a(n("recording",{seconds:p})),p>=180&&this._stopRecording(!1)},500)}_stopRecording(e){let t=this._recorder;if(t){if(e){this._recorder=void 0,window.clearInterval(this._recordTimer),this._recordStream?.getTracks().forEach(o=>o.stop()),this._recordStream=void 0;return}t.state!=="inactive"&&t.stop()}}_qrContent(e){if(e.qr_entity){let t=this._hass?.states[e.qr_entity];return!t||t.state==="unknown"||t.state==="unavailable"?"":t.state}return e.qr}_qrElement(e){let t=document.createElement("div");t.className="qr";let o=eo(e);if(!o)return t.classList.add("qr-error"),t.textContent=A(this._lang,"qrInvalid"),t;let i=to(o);return i.setAttribute("aria-label",e),t.append(i),t}_noteSource(e){let t=this._config,o={text:"",raw:"",templated:!1,todo:"",editable:!1,error:"",max:null,domain:"",changed:"",entityId:"",qr:this._qrContent(e),calendar:e.calendar_entity,calendarFound:this._hass?e.calendar_entity.map(l=>this._hass?.states[l]?"1":"0").join(""):"",calendarDays:e.calendar_days,countdown:this._countdownTarget(e),countdownSet:Xe(e),countdownYearly:e.countdown_repeat==="yearly",suggestions:e.todo_suggestions};if(!t)return o;if(e.todo_entity){let l=this._hass?.states[e.todo_entity];return{...o,text:e.note,raw:e.note,todo:e.todo_entity,entityId:e.todo_entity,changed:t.show_updated?l?.last_changed??"":"",error:this._hass&&!l?A(this._lang,"todoMissing",{entity:e.todo_entity}):""}}if(!e.note_entity)return this._withTemplate({...o,text:e.note,raw:e.note});let i=this._hass?.states[e.note_entity];if(!i)return{...o,entityId:e.note_entity,error:this._hass?A(this._lang,"entityMissing",{entity:e.note_entity}):""};let n=e.note_entity.split(".")[0],a=e.note_attribute,s;if(a){let l=i.attributes[a];s=l==null?"":typeof l=="string"?l:JSON.stringify(l)}else s=i.state==="unknown"||i.state==="unavailable"?"":i.state;let d=typeof i.attributes.max=="number"?i.attributes.max:null;return this._withTemplate({...o,text:s,raw:s,templated:!1,todo:"",editable:!a&&ie.includes(n),error:"",max:d,domain:n,changed:t.show_updated?i.last_changed??"":"",entityId:e.note_entity})}_withTemplate(e){if(!it(e.raw))return e;if(this._templateText===e.raw){if(this._templateError)return{...e,templated:!0,error:`${A(this._lang,"templateError")}: ${this._templateError}`};if(this._templateResult!==void 0)return{...e,templated:!0,text:this._templateResult}}return{...e,templated:!0}}_applyHass(){if(!this._els||!this._config)return;let t=this._slide,o=this._currentFace;if(t.kind==="audio"){if(t.audio_entity){let a=this._audioSourceFromEntity(t)??"";a!==o.audioEntityValue&&(o.audioEntityValue=a,this._applyAudio(o,t)),o.record.classList.toggle("hidden",!this._recordAllowed(t)),this._renderAudioMeta(o,t)}return}if(t.kind==="image"){if(t.image_entity){let a=this._imageSourceFromEntity(t)??"";a!==o.entityValue&&(o.entityValue=a,this._applyImage(o,t)),o.camera.classList.toggle("hidden",!this._cameraAllowed(t))}t.markers.some(a=>a.entity)&&t.markers.map(s=>s.entity?this._hass?.states[s.entity]?.state??"":"").join("|")!==o.markerStates&&this._renderMarkers(o,t);return}if(this._ensureTemplate(t),this._ensureTodo(t),t.calendar_entity.length){let a=JSON.stringify(t.calendar_entity.map(c=>this._hass?.states[c]??null)),s=this._calendars.get(this._calendarKeyOf(this._calendarIds(t),t.calendar_days)),d=!!s?.states&&a!==s?.states;this._ensureCalendar(t,d);let l=this._calendars.get(this._calendarKeyOf(this._calendarIds(t),t.calendar_days));l&&(l.states=a)}(t.todo_entity||t.calendar_entity.length||t.countdown_entity)&&this._applyNoteTitle(o,t);let i=this._noteSource(t),n=this._lastNote;n&&n.text===i.text&&n.raw===i.raw&&n.editable===i.editable&&n.error===i.error&&n.max===i.max&&n.changed===i.changed&&n.entityId===i.entityId&&n.qr===i.qr&&n.countdown===i.countdown&&n.calendar.join()===i.calendar.join()&&n.calendarFound===i.calendarFound&&(!i.todo||n.todo===i.todo)||(this._lastNote=i,o.editButton.classList.toggle("hidden",!i.editable||this._editing),this._editing||this._renderNote(o,i),this._renderMetaFor(o,i),requestAnimationFrame(()=>this._updateScrollState(o)))}_renderMeta(){!this._els||!this._lastNote||this._slide.kind!=="note"||this._renderMetaFor(this._currentFace,this._lastNote)}_renderMetaFor(e,t){if(e.noteMeta.textContent="",this._editing)return;let o=[];t.changed&&o.push(A(this._lang,"updated",{time:Be(new Date(t.changed),this._lang)}));let i=this._slide;if(i?.expires&&!Ue(i.expires)){let n=je(i.expires);if(n){let a=new Intl.DateTimeFormat(this._lang,{day:"numeric",month:"short"}).format(n);o.push(A(this._lang,"expiresOn",{date:a}))}}e.noteMeta.textContent=o.join(" · ")}_updateScrollState(e){let t=e.noteBody,o=t.scrollHeight>t.clientHeight+1,i=t.scrollTop+t.clientHeight>=t.scrollHeight-1;e.noteLayer.classList.toggle("scrollable",o),e.noteLayer.classList.toggle("at-end",i);let n=(this._els?.stage.clientHeight??0)<170;e.expandButton.classList.toggle("hidden",!this._expandAllowed()||!(o||n))}_expandAllowed(){return!!this._config?.show_expand&&!this.hasAttribute("expanded")&&!this._tiles}jumpTo(e){if(!this._config||this._tiles)return;let t=this._slides().length;if(!t)return;let o=(Math.trunc(e)%t+t)%t;o!==this._index&&this._go(o,1,!1)}expand(){let e=this._rawConfig;if(!e||!this._expandAllowed())return;this._closeExpanded();let t=l=>A(this._lang,l),o=document.createElement("dialog");o.className="expand-dialog";let i=document.createElement("div");i.className="expand-header";let n=document.createElement("div");n.className="title",n.textContent=this._slide?.title||this._config?.title||"";let a=document.createElement("button");a.type="button",a.className="icon-button",a.title=t("close"),a.setAttribute("aria-label",t("close")),a.innerHTML='<ha-icon icon="mdi:close"></ha-icon>',a.addEventListener("click",()=>this._closeExpanded()),i.append(n,a);let s=document.createElement("div");s.className="expand-body";let d=document.createElement(O);d.setAttribute("expanded",""),d.setConfig({...e,auto_flip:0,auto_advance:0,hover_flip:!1,ken_burns:!1}),this._hass&&(d.hass=this._hass),d.jumpTo(this._index),s.append(d),o.append(i,s),o.addEventListener("click",l=>{l.target===o&&this._closeExpanded()}),o.addEventListener("close",()=>this._closeExpanded()),this._root.append(o),this._expandDialog=o,this._expandedCard=d,o.showModal()}_closeExpanded(){let e=this._expandDialog;this._expandDialog=void 0,this._expandedCard=void 0,e&&(e.open&&e.close(),e.remove())}_renderNote(e,t){let o=e.noteBody;o.replaceChildren();let i=n=>A(this._lang,n);if(t.error){let n=document.createElement("div");n.className="error-text",n.textContent=t.error,o.append(n);return}if(t.qr&&o.append(this._qrElement(t.qr)),t.countdownSet&&o.append(this._countdownElement(t)),t.todo){t.text.trim()&&o.append(this._markdownElement(t.text)),this._renderTodo(o,t);return}if(t.calendar.length){t.text.trim()&&o.append(this._markdownElement(t.text)),this._renderAgenda(o,t);return}if(!t.text.trim()){if(t.qr||o.querySelector(".countdown"))return;let n=document.createElement("div");n.className="note-empty";let a=document.createElement("span");a.textContent=i("noNote");let s=document.createElement("small");s.textContent=i("noNoteHelp"),n.append(a,s),o.append(n);return}if(this._config?.checklist&&Wt(t.text)){let n=this._canWriteBack(t);for(let a of Kt(t.text)){if(a.type==="markdown"){o.append(this._markdownElement(a.text));continue}let s=document.createElement("div");s.className="checklist";for(let d of a.items){let l=document.createElement("label");l.className=`check${n?"":" static"}`;let c=document.createElement("input");c.type="checkbox",c.checked=d.checked,c.disabled=!n;let u=document.createElement("span");u.textContent=d.text,l.classList.toggle("done",c.checked),n&&c.addEventListener("change",()=>{l.classList.toggle("done",c.checked),this._toggleCheck(t,d.line,c.checked)}),l.append(c,u),s.append(l)}o.append(s)}return}o.append(this._markdownElement(t.text))}_countdownTarget(e){if(e.countdown_entity){let t=this._hass?.states[e.countdown_entity];return!t||t.state==="unknown"||t.state==="unavailable"?"":t.state}return e.countdown}_countdownElement(e){let t=(y,k)=>A(this._lang,y,k),o=document.createElement("div");o.className="countdown";let i=Ce(e.countdown);if(!i)return o.classList.add("countdown-error"),o.textContent=t("countdownInvalid"),o;let n=new Date,a=e.countdownYearly?Lt(i,n):i,s=St(a,n),d=document.createElement("span");d.className="countdown-value";let l=document.createElement("span");if(l.className="countdown-unit",s.value===0)o.classList.add("countdown-now"),d.textContent=t(a.allDay||s.unit==="day"?"countdownToday":"countdownNow");else{let y=new Intl.NumberFormat(this._lang,{style:"unit",unit:s.unit,unitDisplay:"long"}).formatToParts(s.value);d.textContent=y.filter(k=>k.type==="integer"||k.type==="group").map(k=>k.value).join(""),l.textContent=y.filter(k=>k.type==="unit").map(k=>k.value).join(""),d.textContent||(d.textContent=String(s.value))}o.classList.toggle("countdown-past",s.past);let c={weekday:"short",day:"numeric",month:"short"};a.date.getFullYear()!==n.getFullYear()&&(c.year="numeric"),a.allDay||(c.hour="2-digit",c.minute="2-digit");let u=new Intl.DateTimeFormat(this._lang,c).format(a.date),p=document.createElement("span");return p.className="countdown-caption",p.textContent=s.value===0?u:t(s.past?"countdownSince":"countdownUntil",{date:u}),o.append(d),l.textContent&&o.append(l),o.append(p),o.setAttribute("role","group"),o.setAttribute("aria-label",[d.textContent,l.textContent,p.textContent].filter(Boolean).join(" ")),o}_calendarIds(e){return("calendar"in e?e.calendar:e.calendar_entity).filter(o=>this._hass?.states[o])}_calendarKeyOf(e,t){return`${e.join(",")}|${t}`}_calendarState(e){return this._calendars.get(this._calendarKeyOf(this._calendarIds(e),e.calendarDays))}_ensureCalendar(e,t=!1){let o=this._hass,i=this._calendarIds(e);if(!o||!i.length)return;let n=this._calendarKeyOf(i,e.calendar_days),a=this._calendars.get(n)??{loaded:0,error:"",token:0};if(!t&&Date.now()-a.loaded<9e5)return;a.loaded=Date.now();let s=++a.token;this._calendars.set(n,a);let d=new Date,l=V(d),c=new Date(l.getFullYear(),l.getMonth(),l.getDate()+e.calendar_days);o.callWS({type:"call_service",domain:"calendar",service:"get_events",target:{entity_id:i},service_data:{start_date_time:We(d),end_date_time:We(c)},return_response:!0}).then(u=>{s!==a.token||this._calendars.get(n)!==a||(a.events=i.map(p=>({calendar:p,events:u?.response?.[p]?.events??[]})),a.error="",this._redrawCalendar())}).catch(u=>{s!==a.token||this._calendars.get(n)!==a||(console.warn("Pinboard: could not load the calendar",u),a.error=u instanceof Error?u.message:String(u?.message??u),a.loaded=0,this._redrawCalendar())})}_resetCalendar(){this._calendars.clear(),this._agendaShown=""}_redrawCalendar(){!this._els||this._editing||this._slide.kind!=="note"||!this._slide.calendar_entity.length||(this._renderNote(this._currentFace,this._noteSource(this._slide)),this._updateScrollState(this._currentFace))}_agenda(e){return Ct(this._calendarState(e)?.events??[],e.calendarDays)}_agendaKey(e){return e.map(t=>`${t.day.getTime()}:${t.events.map(o=>`${o.start.getTime()}-${o.summary}`).join(",")}`).join("|")}_renderAgenda(e,t){let o=(u,p)=>A(this._lang,u,p),i=this._hass;if(!i)return;for(let u of t.calendar.filter(p=>!i.states[p])){let p=document.createElement("div");p.className="error-text",p.textContent=o("calendarMissing",{entity:u}),e.append(p)}if(!t.calendar.some(u=>i.states[u]))return;let n=this._calendarState(t);if(n?.error&&!n.events){let u=document.createElement("div");u.className="error-text",u.textContent=`${o("calendarError")}: ${n.error}`,e.append(u);return}if(!n?.events){let u=document.createElement("div");u.className="note-empty",u.textContent=o("historyLoading"),e.append(u);return}let a=this._agenda(t);if(this._agendaShown=this._agendaKey(a),!a.length){let u=document.createElement("div");u.className="note-empty";let p=document.createElement("span");p.textContent=o("calendarEmpty",{count:t.calendarDays}),u.append(p),e.append(u);return}let s=new Date,d=t.calendar.length>1,l=new Intl.DateTimeFormat(this._lang,{hour:"2-digit",minute:"2-digit"}),c=document.createElement("div");c.className="agenda";for(let u of a){let p=document.createElement("div");p.className="agenda-day";let y=document.createElement("div");y.className="agenda-date";let k=Math.round((u.day.getTime()-V(s).getTime())/(24*3600*1e3));if(k<=1){let w=new Intl.RelativeTimeFormat(this._lang,{numeric:"auto"}).format(k,"day");y.textContent=w.charAt(0).toLocaleUpperCase(this._lang)+w.slice(1)}else y.textContent=new Intl.DateTimeFormat(this._lang,{weekday:"long",day:"numeric",month:"long"}).format(u.day);p.append(y);for(let w of u.events){let P=document.createElement("div");P.className="agenda-event";let L=document.createElement("span");L.className="agenda-time",w.allDay?L.textContent=o("calendarAllDay"):w.continued?L.textContent=o("calendarUntil",{time:l.format(w.end)}):L.textContent=l.format(w.start);let f=document.createElement("span");f.className="agenda-summary",f.textContent=w.summary,P.append(L,f);let E=[w.location];d&&E.push(String(i.states[w.calendar]?.attributes.friendly_name??w.calendar));let x=E.filter(Boolean).join(" · ");if(x){let M=document.createElement("small");M.className="agenda-detail",M.textContent=x,P.append(M)}p.append(P)}c.append(p)}e.append(c)}_tickNote(){if(!this._els||this._editing||this._tiles)return;let e=this._slide;if(!e||e.kind!=="note")return;let t=this._currentFace,o=this._lastNote;if(o?.countdownSet){let i=t.noteBody.querySelector(".countdown");i&&i.replaceWith(this._countdownElement(o))}e.calendar_entity.length&&(this._ensureCalendar(e),o&&this._calendarState(o)?.events&&this._agendaKey(this._agenda(o))!==this._agendaShown&&this._redrawCalendar())}_renderTodo(e,t){let o=this._config,i=this._hass;if(!o||!i)return;let n=f=>A(this._lang,f),a=this._todoPendingDelete?.entity===t.todo?this._todoPendingDelete:void 0,s=new Set(a?.items.map(f=>f.uid)),d=(this._todoEntity===t.todo?this._todoItems:[]).filter(f=>!s.has(f.uid)),l=d.filter(f=>f.status!=="completed"),c=o.todo_sort==="due"?Ot(l):l,u=Number(i.states[t.todo]?.attributes.supported_features??0),p=o.todo_sort!=="due"&&(u&8)!==0&&l.length>1,y=(u&2)!==0,k=d.filter(f=>f.status==="completed"),w=f=>{let E=document.createElement("div");E.className="todo-item";let x=document.createElement("label");x.className=`check${f.status==="completed"?" done":""}${this._todoBusy.has(f.uid)?" busy":""}`;let M=document.createElement("input");M.type="checkbox",M.checked=f.status==="completed",M.disabled=this._todoBusy.has(f.uid);let D=document.createElement("span");D.textContent=f.summary;let h=Ft(f.due,this._lang);if(h){let m=document.createElement("span");m.className=`todo-due ${h.state}`;let b=document.createElement("ha-icon");b.setAttribute("icon",h.state==="overdue"?"mdi:calendar-alert":"mdi:calendar-blank-outline");let v=document.createElement("span");v.textContent=h.text,m.append(b,v),h.state==="overdue"&&f.status!=="completed"&&(m.title=n("todoOverdue"),v.textContent=`${n("todoOverdue")} · ${h.text}`),D.append(" ",m)}M.addEventListener("change",()=>{x.classList.toggle("done",M.checked),this._setTodoStatus(t.todo,f,M.checked)}),x.append(M,D);let g=document.createElement("button");g.type="button",g.className="icon-button todo-edit",g.title=n("todoEdit"),g.setAttribute("aria-label",n("todoEdit")),g.innerHTML='<ha-icon icon="mdi:pencil-outline"></ha-icon>';let _=document.createElement("div");if(_.dataset.uid=f.uid,p&&f.status!=="completed"){let m=document.createElement("button");m.type="button",m.className="icon-button todo-handle",m.title=n("todoMove"),m.setAttribute("aria-label",`${n("todoMove")}: ${f.summary}`),m.innerHTML='<ha-icon icon="mdi:drag-vertical"></ha-icon>',this._bindTodoHandle(m,_,t.todo),E.append(m)}if(E.append(x,g),_.append(E),f.description){let m=document.createElement("div");m.className="todo-desc",m.append(this._markdownElement(f.description)),_.append(m)}return g.addEventListener("click",m=>{m.stopPropagation(),this._openTodoEditor(_,t.todo,f,u)}),_};if(d.length){let f=document.createElement("div");if(f.className="checklist",c.forEach(E=>f.append(w(E))),e.append(f),k.length&&o.todo_show_completed){let E=document.createElement("div");E.className="todo-section";let x=document.createElement("span");if(x.textContent=`${n("todoDone")} · ${k.length}`,E.append(x),y){let D=document.createElement("button");D.type="button",D.className="todo-clear",D.textContent=n("todoClear"),D.title=n("todoClearHelp"),D.setAttribute("aria-label",n("todoClearHelp")),D.addEventListener("click",h=>{h.stopPropagation(),this._deleteTodoLater(t.todo,k)}),E.append(D)}let M=document.createElement("div");M.className="checklist",k.forEach(D=>M.append(w(D))),e.append(E,M)}}else{let f=document.createElement("div");f.className="note-empty";let E=document.createElement("span");E.textContent=n("todoEmpty");let x=document.createElement("small");x.textContent=n("todoEmptyHelp"),f.append(E,x),e.append(f)}if(a){let f=document.createElement("div");f.className="todo-undo",f.setAttribute("role","status");let E=document.createElement("span");E.textContent=a.items.length===1?A(this._lang,"todoDeleted",{title:a.items[0].summary}):A(this._lang,"todoCleared",{count:String(a.items.length)});let x=document.createElement("button");x.type="button",x.className="btn",x.textContent=n("undo"),x.addEventListener("click",M=>{M.stopPropagation(),this._undoTodoDelete()}),f.append(E,x),e.append(f)}if(o.todo_add){let f=document.createElement("div");f.className="todo-add";let E=document.createElement("input");E.type="text",E.placeholder=n("todoAdd"),E.setAttribute("aria-label",n("todoAdd"));let x=document.createElement("button");x.type="button",x.setAttribute("aria-label",n("todoAdd")),x.innerHTML='<ha-icon icon="mdi:plus"></ha-icon>';let M=()=>{let D=E.value.trim();D&&(E.value="",this._addTodoItem(t.todo,D))};x.addEventListener("click",D=>{D.stopPropagation(),M()}),E.addEventListener("keydown",D=>{D.stopPropagation(),D.key==="Enter"&&(D.preventDefault(),M())}),E.addEventListener("click",D=>D.stopPropagation()),f.append(E,x),e.append(f)}let P=new Set(l.map(f=>f.summary.trim().toLocaleLowerCase())),L=t.suggestions.filter(f=>!P.has(f.toLocaleLowerCase()));if(L.length&&this._todoEntity===t.todo){let f=document.createElement("div");f.className="todo-suggestions",f.setAttribute("role","group"),f.setAttribute("aria-label",n("todoSuggestions"));for(let E of L){let x=document.createElement("button");x.type="button",x.className="todo-suggestion",x.innerHTML='<ha-icon icon="mdi:plus"></ha-icon>',x.append(document.createTextNode(E)),x.setAttribute("aria-label",A(this._lang,"todoSuggest",{title:E})),x.addEventListener("click",M=>{M.stopPropagation(),x.disabled=!0;let D=k.find(h=>h.summary.trim().toLocaleLowerCase()===E.toLocaleLowerCase());D?this._setTodoStatus(t.todo,D,!1):this._addTodoItem(t.todo,E)}),f.append(x)}e.append(f)}}_ensureTodo(e){let t=e.todo_entity;if(!t||!this._hass){this._todoEntity&&this._unsubscribeTodo();return}if(t===this._todoEntity)return;this._unsubscribeTodo(),this._todoEntity=t;let o=i=>{if(this._todoEntity!==t)return;let n=JSON.stringify(i.map(a=>[a.uid,a.summary,a.status,a.due??"",a.description??""]));if(n!==this._todoKey){if(this._todoKey=n,this._todoItems=i,this._todoBusy.clear(),this._todoDragging){this._todoDeferred=!0;return}this._els&&this._slide.todo_entity===t&&!this._editing&&(this._renderNote(this._currentFace,this._noteSource(this._slide)),this._updateScrollState(this._currentFace))}};this._hass.connection?(this._todoUnsub=this._hass.connection.subscribeMessage(i=>o(i.items??[]),{type:"todo/item/subscribe",entity_id:t}),this._todoUnsub.catch(()=>{})):this._hass.callWS({type:"todo/item/list",entity_id:t}).then(i=>o(i.items??[])).catch(()=>{})}_unsubscribeTodo(){let e=this._todoUnsub;this._todoUnsub=void 0,this._todoEntity="",this._todoItems=[],this._todoKey="",this._todoBusy.clear(),e&&e.then(t=>t()).catch(()=>{})}async _setTodoStatus(e,t,o){if(this._hass){this._todoBusy.add(t.uid);try{await this._hass.callService("todo","update_item",{entity_id:e,item:t.uid,status:o?"completed":"needs_action"})}catch(i){console.warn("Pinboard: could not update the to-do item",i),this._todoBusy.delete(t.uid),this._todoKey="",this._renderNote(this._currentFace,this._noteSource(this._slide))}}}_openTodoEditor(e,t,o,i){let n=this._hass;if(!n||e.querySelector(".todo-editor"))return;let a=g=>A(this._lang,g);e.querySelector(".todo-desc")?.classList.add("hidden");let s=document.createElement("div");s.className="todo-editor";let d=document.createElement("input");d.type="text",d.value=o.summary,d.placeholder=a("todoTitle");let l=document.createElement("textarea");l.rows=4,l.value=o.description??"",l.placeholder=a("todoDetails");let c=_e(l,a),u=(i&48)!==0,p=(i&32)!==0,y=jt(o.due),k=document.createElement("div");k.className="todo-due-fields";let w=document.createElement("input");w.type="date",w.value=y.date,w.setAttribute("aria-label",a("todoDue"));let P=document.createElement("input");if(P.type="time",P.value=y.time,P.setAttribute("aria-label",a("todoDueTime")),u){let g=document.createElement("span");g.textContent=a("todoDue"),k.append(g,w),p&&k.append(P)}let L=document.createElement("div");L.className="actions";let f=document.createElement("button");f.type="button",f.className="btn",f.textContent=a("todoDelete");let E=document.createElement("div");E.className="spacer";let x=document.createElement("button");x.type="button",x.className="btn",x.textContent=a("cancel");let M=document.createElement("button");M.type="button",M.className="btn primary",M.textContent=a("save"),L.append(f,E,x,M),s.append(d,c,l),u&&s.append(k),s.append(L),e.append(s);for(let g of[d,l,w,P])g.addEventListener("keydown",_=>{let m=_;m.stopPropagation(),m.key==="Escape"&&D(),m.key==="Enter"&&(m.ctrlKey||m.metaKey||g===d)&&(m.preventDefault(),h())}),g.addEventListener("click",_=>_.stopPropagation());let D=()=>{s.remove(),e.querySelector(".todo-desc")?.classList.remove("hidden")},h=async()=>{let g=d.value.trim()||o.summary,_=l.value.trim();M.disabled=!0;try{let m={entity_id:t,item:o.uid};g!==o.summary&&(m.rename=g),_!==(o.description??"")&&(m.description=_),u&&Object.assign(m,Ut(y,w.value,p?P.value:"",(i&16)!==0)),Object.keys(m).length>2&&await n.callService("todo","update_item",m),D()}catch(m){console.warn("Pinboard: could not update the to-do item",m),M.disabled=!1}};x.addEventListener("click",D),M.addEventListener("click",()=>{h()}),f.addEventListener("click",g=>{g.stopPropagation(),D(),this._deleteTodoLater(t,o)}),d.focus()}_bindTodoHandle(e,t,o){let i=()=>Array.from(t.parentElement?.children??[]),n=-1,a=d=>{let l=t.parentElement;if(l)for(let c of i()){if(c===t)continue;let u=c.getBoundingClientRect(),p=u.top+u.height/2,y=i().indexOf(c)<i().indexOf(t);if(y&&d.clientY<p){l.insertBefore(t,c);break}!y&&d.clientY>p&&l.insertBefore(t,c.nextSibling)}},s=()=>{window.removeEventListener("pointermove",a,!0),window.removeEventListener("pointerup",s,!0),window.removeEventListener("pointercancel",s,!0),t.classList.remove("dragging"),this._todoDragging=!1,i().indexOf(t)!==n?this._moveTodoItem(o,t.dataset.uid??"",i(),t):this._todoDeferred&&this._rerenderTodo(),this._todoDeferred=!1};e.addEventListener("pointerdown",d=>{d.button!==0||this._todoDragging||(d.preventDefault(),d.stopPropagation(),n=i().indexOf(t),this._todoDragging=!0,t.classList.add("dragging"),window.addEventListener("pointermove",a,!0),window.addEventListener("pointerup",s,!0),window.addEventListener("pointercancel",s,!0))});for(let d of["pointermove","pointerup","pointercancel"])e.addEventListener(d,l=>l.stopPropagation());e.addEventListener("click",d=>d.stopPropagation()),e.addEventListener("keydown",d=>{if(d.key!=="ArrowUp"&&d.key!=="ArrowDown")return;d.preventDefault(),d.stopPropagation();let l=t.parentElement,c=i(),u=c.indexOf(t),p=d.key==="ArrowUp"?u-1:u+1;!l||p<0||p>=c.length||(l.insertBefore(t,d.key==="ArrowUp"?c[p]:c[p].nextSibling),this._moveTodoItem(o,t.dataset.uid??"",i(),t,!0))})}async _moveTodoItem(e,t,o,i,n=!1){let a=this._hass;if(!a||!t)return;let s=o.indexOf(i),d=s>0?o[s-1].dataset.uid:void 0,l=this._todoItems.filter(p=>p.uid!==t),c=this._todoItems.find(p=>p.uid===t);if(c){let p=d?l.findIndex(y=>y.uid===d)+1:0;l.splice(p,0,c),this._todoItems=l}let u={type:"todo/item/move",entity_id:e,uid:t};d&&(u.previous_uid=d);try{await a.callWS(u)}catch(p){console.warn("Pinboard: could not move the to-do item",p),this._todoKey=""}this._rerenderTodo(),n&&this._currentFace.noteBody.querySelector(`[data-uid="${CSS.escape(t)}"] .todo-handle`)?.focus()}_rerenderTodo(){!this._els||!this._slide.todo_entity||this._editing||(this._renderNote(this._currentFace,this._noteSource(this._slide)),this._updateScrollState(this._currentFace))}_deleteTodoLater(e,t){this._commitTodoDelete();let o=Array.isArray(t)?[...t]:[t];if(!o.length)return;let i=window.setTimeout(()=>this._commitTodoDelete(),6e3);this._todoPendingDelete={entity:e,items:o,timer:i},this._rerenderTodo()}_undoTodoDelete(){let e=this._todoPendingDelete;e&&(window.clearTimeout(e.timer),this._todoPendingDelete=void 0,this._rerenderTodo())}_commitTodoDelete(){let e=this._todoPendingDelete;if(!e)return;window.clearTimeout(e.timer),this._todoPendingDelete=void 0;let t=this._hass;t&&t.callService("todo","remove_item",{entity_id:e.entity,item:e.items.map(o=>o.uid)}).catch(o=>{console.warn("Pinboard: could not delete the to-do item",o),this._rerenderTodo()}),this._rerenderTodo()}async _addTodoItem(e,t){if(this._hass)try{await this._hass.callService("todo","add_item",{entity_id:e,item:t})}catch(o){console.warn("Pinboard: could not add the to-do item",o)}}_markdownElement(e){if(this._markdownReady){let o=document.createElement("ha-markdown");return o.setAttribute("breaks",""),o.breaks=!0,o.content=e,o}let t=document.createElement("div");return t.className="note-text",t.textContent=e,t}_canWriteBack(e){return!!this._config?.checklist_writeback&&e.editable&&!e.templated&&!!this._hass}async _toggleCheck(e,t,o){if(!this._canWriteBack(e)||!this._hass)return;let i=Yt(e.raw,t,o);this._lastNote={...e,raw:i,text:i};try{await this._hass.callService(e.domain,"set_value",{entity_id:e.entityId,value:i})}catch(n){console.warn("Pinboard: could not save the checklist",n),this._lastNote=void 0,this._applyHass()}}_ensureMarkdown(){this._markdownReady||(window.loadCardHelpers?.().then(e=>{e.createCardElement({type:"markdown",content:" "})}).catch(()=>{}),customElements.whenDefined("ha-markdown").then(()=>{this._markdownReady=!0,this._els&&this._lastNote&&!this._editing&&this._slide.kind==="note"&&this._renderNote(this._currentFace,this._lastNote)}))}_startEdit(){let e=this._els;if(!e||this._slide.kind!=="note"||!this._hass)return;let t=this._currentFace,o=this._lastNote??this._noteSource(this._slide);o.editable&&(this._editing=!0,this._stopTimers(),e.scene.classList.add("editing"),e.stage.classList.add("editing"),this._closeHistory(t),t.noteBody.style.display="none",t.noteFooter.style.display="none",t.editButton.classList.add("hidden"),t.noteEditor.classList.add("visible"),t.errorText.textContent="",t.textarea.value=o.text,o.max?t.textarea.maxLength=o.max:t.textarea.removeAttribute("maxlength"),this._updateCounter(),t.textarea.focus(),t.textarea.setSelectionRange(t.textarea.value.length,t.textarea.value.length))}_finishEdit(){let e=this._els;if(!e)return;let t=this._currentFace;this._editing=!1,this._saving=!1,e.scene.classList.remove("editing"),e.stage.classList.remove("editing"),t.noteBody.style.display="",t.noteFooter.style.display="",t.noteEditor.classList.remove("visible"),t.saveButton.disabled=!1,t.cancelButton.disabled=!1,t.saveButton.textContent=A(this._lang,"save");let o=this._noteSource(this._slide);this._lastNote=o,t.editButton.classList.toggle("hidden",!o.editable),this._renderNote(t,o),this._renderMetaFor(t,o),this._updateScrollState(t),this._startTimers(),e.stage.focus({preventScroll:!0})}_cancelEdit(){!this._editing||this._saving||this._finishEdit()}async _saveEdit(){if(!this._els||!this._hass||!this._editing||this._saving)return;let t=this._currentFace,o=this._lastNote??this._noteSource(this._slide),i=t.textarea.value;if(i===o.text){this._finishEdit();return}this._saving=!0,t.saveButton.disabled=!0,t.cancelButton.disabled=!0,t.saveButton.textContent=A(this._lang,"saving"),t.errorText.textContent="";try{await this._hass.callService(o.domain,"set_value",{entity_id:o.entityId,value:i}),this._lastNote={...o,text:i},this._finishEdit(),this._renderNote(t,this._lastNote)}catch(n){this._saving=!1,t.saveButton.disabled=!1,t.cancelButton.disabled=!1,t.saveButton.textContent=A(this._lang,"save");let a=n instanceof Error?n.message:n?.message;t.errorText.textContent=`${A(this._lang,"saveFailed")}${a?`: ${a}`:""}`}}_updateCounter(){if(!this._els)return;let e=this._currentFace,t=(this._lastNote??this._noteSource(this._slide)).max;if(!t){e.counter.textContent="";return}let o=t-e.textarea.value.length;e.counter.textContent=A(this._lang,"charsLeft",{count:o}),e.counter.classList.toggle("over",o<0)}_gestureAllowed(e){if(this._editing)return!1;for(let t of e.composedPath())if(t instanceof HTMLAnchorElement||t instanceof HTMLButtonElement||t instanceof HTMLInputElement||t instanceof HTMLLabelElement||t instanceof HTMLElement&&t.classList.contains("audio-progress")||t instanceof HTMLElement&&(t.classList.contains("note-editor")||t.classList.contains("todo-editor")))return!1;return!0}async _handleGesture(e){let t=this._config;if(!t||this._editing)return;if(e==="tap"){let a=this._root,s=a.getSelection?a.getSelection():window.getSelection();if(s&&s.toString().length>0)return}let o=this._slide,i=t.entries[o.entry]??o,n=e==="hold"?o.hold_action??t.hold_action:e==="double_tap"?o.double_tap_action??t.double_tap_action:o.tap_action??t.tap_action;if(e==="hold"&&n.action==="none"&&this._expandAllowed()){this.expand();return}try{let a=await kt(this,this._hass,{note_entity:i.note_entity,image_entity:i.image_entity},n,A(this._lang,"confirm"));a==="flip"?this.goTo("next"):a==="expand"&&this.expand()}catch(a){console.warn("Pinboard: action failed",a)}}_onStageKeydown=e=>{this._editing||e.target!==this._els?.stage||(e.key==="Enter"||e.key===" "?(e.preventDefault(),this._handleGesture("tap")):e.key==="ArrowRight"?(e.preventDefault(),this.goTo("next")):e.key==="ArrowLeft"&&(e.preventDefault(),this.goTo("prev")))};_onMouseEnter=()=>{!this._config?.hover_flip||!this._hoverQuery.matches||this._editing||this.goTo("next")};_onMouseLeave=()=>{if(!this._config?.hover_flip||!this._hoverQuery.matches||this._editing)return;let e=this._startIndex();e!==this._index&&this._go(e,-1,!0)};_onMotionChange=()=>{this._applyMode()};_onVisibilityChange=()=>{document.hidden?this._stopTimers():this._startTimers()};_hideLater(e,t){let o=window.setTimeout(()=>{this._statusTimers.delete(o),e()},t);this._statusTimers.add(o)}_autoPaused(){if(this._editing||document.hidden||this._audio&&!this._audio.paused&&!this._audio.ended||this._recorder||this._expandDialog?.open)return!0;let e=this._els?this._currentFace:void 0;return!!(e&&!e.historyPanel.classList.contains("hidden"))}_startTimers(){this._stopTimers();let e=this._config;if(!this.isConnected||!e||this._tiles||!this._els||document.hidden)return;let t=e.auto_flip||e.auto_advance;t>0&&this._slides().length>1&&(this._autoTimer=window.setInterval(()=>{if(!this._autoPaused()){this._autoStepping=!0;try{this.goTo("next")}finally{this._autoStepping=!1}}},t*1e3))}_stopTimers(){window.clearInterval(this._autoTimer),this._autoTimer=void 0}_restartTimers(){this._autoTimer!==void 0&&this._startTimers()}_observeResize(){!this._els||typeof ResizeObserver>"u"||(this._resizeObserver?.disconnect(),this._resizeObserver=new ResizeObserver(()=>{this._updateDepth(),this._els&&this._updateScrollState(this._currentFace)}),this._resizeObserver.observe(this._els.stage))}_updateDepth(){let e=this._els;!e||this._mode()!=="cube"||(e.scene.classList.add("no-transition"),e.faces.forEach((t,o)=>{t.el.style.transform=this._faceTransform(this._faceAngle[o])}),e.scene.style.transform=this._sceneTransform(this._angle),e.scene.offsetWidth,e.scene.classList.remove("no-transition"))}};var qe=["more-info","toggle","navigate","url","perform-action","none"],Yo=["image","media"],dt={},de=["kind","title","image","image_entity","note","note_entity","note_attribute","todo_entity","expires","starts","color","text_color","qr","qr_entity","calendar_entity","calendar_days","countdown","countdown_entity","countdown_repeat","todo_suggestions","markers","audio","audio_entity","visible","tap_action","hold_action","double_tap_action"],lt=["slides","images"],Go=`
<details class="section templates" data-section="templates">
  <summary class="templates-label"></summary>
  <div class="section-body">
    <p class="picture-help templates-help"></p>
    <label class="template-field"><span class="template-type-label"></span><select class="template-type"></select></label>
    <label class="template-field template-entity-field"><span class="template-entity-label"></span><select class="template-entity"></select></label>
    <div class="status template-status" role="status"></div>
    <button class="btn primary apply-template" type="button"></button>
  </div>
</details>
<div class="pages">
  <div class="pages-label"></div>
  <div class="pages-help"></div>
  <div class="chips"></div>
  <div class="chips add-row"></div>
  <div class="status max-note"></div>
  <div class="buttons entry-actions">
    <button class="btn move-left" type="button"><ha-icon icon="mdi:arrow-left"></ha-icon><span></span></button>
    <button class="btn move-right" type="button"><ha-icon icon="mdi:arrow-right"></ha-icon><span></span></button>
    <button class="btn remove-page" type="button"><ha-icon icon="mdi:delete-outline"></ha-icon><span></span></button>
  </div>
</div>
<aside class="setup-guidance hidden" aria-live="polite">
  <strong class="setup-label"></strong>
  <ul class="setup-messages"></ul>
</aside>
<details class="section picture" data-section="picture">
  <summary class="picture-label"></summary>
  <div class="section-body">
    <div class="picture-row">
      <div class="preview"><img alt="" draggable="false" /><ha-icon icon="mdi:image-outline"></ha-icon></div>
      <div class="picture-actions">
        <div class="picture-help"></div>
        <div class="buttons">
          <button class="btn primary upload" type="button"><ha-icon icon="mdi:upload"></ha-icon><span></span></button>
          <button class="btn clear" type="button"><ha-icon icon="mdi:close"></ha-icon><span></span></button>
        </div>
        <div class="status"></div>
        <input class="file" type="file" accept="image/*" hidden />
      </div>
    </div>
  </div>
</details>
<details class="section markers-editor hidden" data-section="markers">
  <summary class="markers-label"></summary>
  <div class="section-body">
    <div class="picture-help markers-help"></div>
    <div class="marker-canvas"><img alt="" draggable="false" /><div class="pins"></div></div>
    <div class="marker-list"></div>
  </div>
</details>
<details class="section note-block hidden" data-section="note">
  <summary class="note-label"></summary>
  <div class="section-body">
    <div class="picture-help note-help"></div>
    <div class="md-toolbar-slot"></div>
    <textarea class="note-text" rows="6" spellcheck="true"></textarea>
    <div class="note-preview"></div>
  </div>
</details>
<details class="section audio-editor hidden" data-section="audio">
  <summary class="audio-label"></summary>
  <div class="section-body">
    <div class="picture-help audio-help"></div>
    <div class="buttons">
      <button class="btn primary record-btn" type="button"><ha-icon icon="mdi:microphone"></ha-icon><span></span></button>
      <button class="btn upload-audio" type="button"><ha-icon icon="mdi:upload"></ha-icon><span></span></button>
      <input class="audio-file" type="file" accept="audio/*" hidden />
    </div>
    <div class="status audio-editor-status"></div>
    <audio class="audio-preview" controls preload="metadata"></audio>
  </div>
</details>
<ha-form class="page-form"></ha-form>
<details class="section import-section" data-section="import">
  <summary class="import-label"></summary>
  <div class="section-body">
    <div class="picture-help import-help"></div>
    <div class="import-row">
      <input class="import-folder" type="text" />
      <button class="btn import" type="button"><ha-icon icon="mdi:folder-image"></ha-icon><span></span></button>
    </div>
    <div class="status import-status"></div>
  </div>
</details>
<div class="divider"></div>
<ha-form class="card-form"></ha-form>
<div class="divider"></div>
<details class="section preview-section" data-section="preview" open>
  <summary class="preview-label"></summary>
  <div class="section-body">
    <div class="picture-help preview-help"></div>
    <div class="preview-card"></div>
    <div class="buttons"><button class="btn primary play" type="button"><ha-icon icon="mdi:play"></ha-icon><span></span></button></div>
  </div>
</details>
<div class="version">Pinboard ${be}</div>`,Xo=`
.pages {
  margin-bottom: 16px;
}
.template-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 12px 0;
}
.template-field select {
  font: inherit;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid var(--divider-color);
  border-radius: 8px;
  color: var(--primary-text-color);
  background: var(--card-background-color);
}
.template-field select:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}
.template-entity-field.hidden,
.setup-guidance.hidden {
  display: none;
}
.setup-guidance {
  padding: 12px 14px;
  margin-bottom: 16px;
  border-left: 3px solid var(--primary-color);
  background: var(--secondary-background-color);
  border-radius: 8px;
  font-size: 0.85em;
  line-height: 1.5;
}
.setup-messages {
  padding-left: 18px;
  margin: 6px 0 0;
}
.setup-messages li + li {
  margin-top: 6px;
}
.pages-label,
.picture-label {
  font-weight: 500;
}
.pages-help,
.picture-help {
  font-size: 0.85em;
  color: var(--secondary-text-color);
  margin-top: 2px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.chip {
  appearance: none;
  font: inherit;
  font-size: 0.9em;
  font-weight: 500;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: transparent;
  color: var(--primary-text-color);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.chip ha-icon {
  --mdc-icon-size: 16px;
}
.add-row {
  margin-top: 8px;
}
.entry-actions {
  margin-top: 10px;
}
.chip[draggable="true"] {
  cursor: grab;
}
.chip.dragging {
  opacity: 0.4;
}
.chip.drop-target {
  outline: 2px dashed var(--primary-color);
  outline-offset: 2px;
}
.import-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.import-row input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 0.9em;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  color: var(--primary-text-color);
  outline: none;
}
.import-row input:focus {
  border-color: var(--primary-color);
}

.preview-card {
  margin: 10px 0;
  max-width: 420px;
}
.preview-card pinboard-card {
  display: block;
}
.entry-actions:not(:has(.btn:not(.hidden))) {
  display: none;
}
.chip.add ha-icon {
  --mdc-icon-size: 16px;
}
.chip.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--text-primary-color, #fff);
}
.section {
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  border-radius: 10px;
  margin-bottom: 12px;
  background: var(--card-background-color, transparent);
}
.section.hidden {
  display: none;
}
.section > summary {
  cursor: pointer;
  list-style: none;
  padding: 10px 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  user-select: none;
}
.section > summary::-webkit-details-marker {
  display: none;
}
.section > summary::before {
  content: "";
  width: 8px;
  height: 8px;
  border-right: 2px solid var(--secondary-text-color);
  border-bottom: 2px solid var(--secondary-text-color);
  transform: rotate(-45deg);
  transition: transform 150ms ease;
  margin-right: 4px;
  flex: none;
}
.section[open] > summary::before {
  transform: rotate(45deg);
}
.section-body {
  padding: 0 14px 14px;
}
.picture-row {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.note-text {
  width: 100%;
  min-height: 120px;
  box-sizing: border-box;
  resize: vertical;
  margin-top: 6px;
  padding: 10px 12px;
  font: inherit;
  line-height: 1.45;
  color: var(--primary-text-color);
  background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  outline: none;
}
.note-text:focus {
  border-color: var(--primary-color);
}
.note-preview {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px dashed var(--divider-color, rgba(0, 0, 0, 0.12));
  font-size: 0.95em;
  line-height: 1.5;
  min-height: 24px;
}
.note-preview:empty {
  display: none;
}
.note-preview p:first-child { margin-top: 0; }
.note-preview p:last-child { margin-bottom: 0; }
.md-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  margin-top: 8px;
}
.md-button {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--primary-text-color);
  opacity: 0.75;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.md-button ha-icon {
  --mdc-icon-size: 20px;
}
.md-button:hover,
.md-button:focus-visible {
  background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08);
  opacity: 1;
  outline: none;
}
.preview {
  position: relative;
  flex: none;
  width: 136px;
  min-height: 92px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--secondary-background-color, #f2f2f2);
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  display: flex;
  align-items: center;
  justify-content: center;
}
.preview img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.preview img:not([src]) {
  display: none;
}
.preview ha-icon {
  --mdc-icon-size: 36px;
  color: var(--secondary-text-color);
}
.preview.has-image ha-icon {
  display: none;
}
.picture-actions {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}
.btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: inherit;
  font-size: 0.9em;
  font-weight: 500;
  padding: 7px 14px 7px 10px;
  border-radius: 999px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: transparent;
  color: var(--primary-text-color);
  cursor: pointer;
}
.btn ha-icon {
  --mdc-icon-size: 18px;
}
.btn.primary {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--text-primary-color, #fff);
}
.btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.btn.hidden {
  display: none;
}
.status {
  font-size: 0.85em;
  color: var(--secondary-text-color);
  min-height: 1.2em;
}
.status.error {
  color: var(--error-color, #db4437);
}

.marker-canvas {
  position: relative;
  margin-top: 10px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--secondary-background-color, #f2f2f2);
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  cursor: crosshair;
  min-height: 80px;
}
.marker-canvas img {
  display: block;
  width: 100%;
  height: auto;
}
.marker-canvas img:not([src]) {
  display: none;
}
.marker-canvas .pins {
  position: absolute;
  inset: 0;
}
.marker-canvas .pin {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #fff;
  background: var(--primary-color);
  color: #fff;
  font: inherit;
  font-size: 0.75em;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}
.marker-canvas .pin.selected {
  background: var(--error-color, #db4437);
  transform: translate(-50%, -50%) scale(1.15);
}
.marker-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}
.marker-row {
  display: grid;
  grid-template-columns: 28px 1fr 1fr 1fr 36px;
  gap: 8px;
  align-items: center;
}
.marker-row.selected .marker-number {
  background: var(--error-color, #db4437);
}
.marker-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary-color);
  color: #fff;
  font-size: 0.75em;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  padding: 0;
}
.marker-row input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  font: inherit;
  font-size: 0.9em;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
  background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
  color: var(--primary-text-color);
  outline: none;
}
.marker-row input:focus {
  border-color: var(--primary-color);
}
.marker-row .icon-button {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--secondary-text-color);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.marker-empty {
  font-size: 0.85em;
  color: var(--secondary-text-color);
  margin-top: 8px;
}
@media (max-width: 480px) {
  .marker-row { grid-template-columns: 28px 1fr 36px; }
  .marker-row input.marker-icon, .marker-row input.marker-entity { grid-column: 2; }
}

.audio-preview {
  display: block;
  width: 100%;
  margin-top: 8px;
}
.audio-preview:not([src]) {
  display: none;
}
.record-btn.active {
  background: var(--error-color, #db4437);
  border-color: var(--error-color, #db4437);
}
.divider {
  height: 1px;
  background: var(--divider-color, rgba(0, 0, 0, 0.12));
  margin: 20px 0;
}
@media (max-width: 480px) {
  .picture-row { flex-direction: column; }
  .preview { width: 100%; min-height: 140px; }
}
`,Ve=class extends HTMLElement{_root;_config;_hass;_lang="en";_built=!1;_pageIndex=0;_pageForm;_cardForm;_chips;_previewImg;_preview;_fileInput;_status;_clearButton;_uploadButton;_removePageButton;_moveLeftButton;_moveRightButton;_uploading=!1;_previewToken=0;_selectedMarker=-1;_canvasImg;_previewCard;_openSections=new Map;_noteText;_noteTimer;_dragIndex=-1;_importing=!1;_recorder;_recordTimer;_templateKind="shopping";_templateEntity="";constructor(){super(),this._root=this.attachShadow({mode:"open"})}setConfig(e){this._config={...e};let t=ue(this._config).length;this._pageIndex>=t&&(this._pageIndex=t-1),this._render()}set hass(e){this._hass=e;let t=He(e),o=t!==this._lang;this._lang=t,this._pageForm&&(this._pageForm.hass=e),this._cardForm&&(this._cardForm.hass=e),this._previewCard&&(this._previewCard.hass=e),o?this._render():(this._renderTemplates(),this._renderSetupGuidance(),this._updatePreview())}get hass(){return this._hass}_pages(){return this._config?ue(this._config):[{}]}_page(){return this._pages()[this._pageIndex]??{}}_kindOf(e){let t=ae(e)||e.kind==="image",o=G(e)||e.kind==="note",i=ce(e)||e.kind==="audio";return[t,o,i].filter(Boolean).length>1?"both":i?"audio":o?"note":"image"}_slideCount(e){return Ie(e.map(Ne)).length}_withPage(e,t){let o={...this._config??{type:""}},i=this._pages().map(n=>({...n}));return i[e]=ct(t),this._withPages(o,i)}_withPages(e,t){let o={...e};for(let i of de)i!=="title"&&delete o[i];for(let i of lt)delete o[i];if(t.length<=1){let i=ct(t[0]??{});for(let n of de){if(n==="title"){i.title&&!o.title&&(o.title=i.title);continue}i[n]!==void 0&&(o[n]=i[n])}}else o.slides=t.map(ct);return o}_addPage(e){let t=this._pages().map(o=>({...o}));this._slideCount(t)>=10||(t.push(e==="image"?{}:{kind:e}),this._pageIndex=t.length-1,this._emit(this._withPages(this._config??{type:""},t)))}_renderTemplates(){let e=this._root.querySelector(".template-type"),t=this._root.querySelector(".template-entity"),o=this._root.querySelector(".apply-template"),i=this._root.querySelector(".template-status");if(!e||!t||!o||!i)return;let n=c=>A(this._lang,c);e.replaceChildren();for(let c of["shopping","family","maintenance"])e.add(new Option(n(`editor_template_${c}`),c));e.value=this._templateKind;let a=this._templateKind==="shopping"?["todo"]:ie,s=Object.keys(this._hass?.states??{}).filter(c=>a.includes(c.split(".")[0])).sort();t.replaceChildren(new Option(n("editor_template_choose"),""));for(let c of s){let u=this._hass?.states[c].attributes.friendly_name;t.add(new Option(typeof u=="string"?`${u} (${c})`:c,c))}s.includes(this._templateEntity)||(this._templateEntity=""),t.value=this._templateEntity;let d=this._templateKind!=="maintenance";this._root.querySelector(".template-entity-field")?.classList.toggle("hidden",!d);let l=this._slideCount(this._pages())>=10;o.disabled=l||d&&!this._templateEntity,o.textContent=n("editor_template_add"),i.textContent=l?n("editor_max_slides"):d&&s.length===0?n(this._templateKind==="shopping"?"editor_template_missing_todo":"editor_template_missing_text"):d&&!this._templateEntity?n("editor_template_choose"):""}_applyTemplate(){let e=this._root.querySelector(".template-status"),t=d=>A(this._lang,d),o=this._pages().map(d=>({...d}));if(this._slideCount(o)>=10){e&&(e.textContent=t("editor_max_slides"));return}let i=this._templateKind==="shopping"?["todo"]:ie;if(this._templateKind!=="maintenance"&&(!this._hass?.states[this._templateEntity]||!i.includes(this._templateEntity.split(".")[0]))){e&&(e.textContent=t("editor_template_choose"));return}let n=t(`editor_template_${this._templateKind}`),a=this._templateKind==="shopping"?{title:n,todo_entity:this._templateEntity,color:"yellow"}:this._templateKind==="family"?{title:n,note_entity:this._templateEntity,color:"blue"}:{title:n,note:t("editor_template_maintenance_note"),color:"green"};o.length===1&&Object.values(o[0]).every(d=>d==null||d==="")?o[0]=a:o.push(a),this._pageIndex=o.length-1;let s=this._withPages(this._config??{type:`custom:${O}`},o);for(let d of["tap_action","hold_action","double_tap_action"])this._config?.[d]&&(s[d]=this._config[d]);this._emit(s)}_renderSetupGuidance(){let e=this._root.querySelector(".setup-guidance"),t=this._root.querySelector(".setup-messages");if(!e||!t)return;let o=(a,s)=>A(this._lang,a,s),i=this._page(),n=[];if(this._hass){let a=Array.isArray(i.calendar_entity)?i.calendar_entity:i.calendar_entity?[i.calendar_entity]:[],s=[...["image_entity","note_entity","todo_entity","audio_entity","countdown_entity"].map(d=>i[d]),...a];for(let d of s){if(!d)continue;let l=this._hass.states[d];l?(l.state==="unknown"||l.state==="unavailable")&&n.push(o("editor_setup_unavailable",{entity:d})):n.push(o("editor_setup_missing",{entity:d}))}}if(!i.todo_entity)if(i.note_entity){let a=!i.note_attribute&&ie.includes(i.note_entity.split(".")[0]);a||n.push(o("editor_setup_readonly"));let s=this._hass?.states[i.note_entity];i.note_attribute&&s&&!(i.note_attribute in s.attributes)&&n.push(o("editor_setup_attribute",{attribute:i.note_attribute,entity:i.note_entity}));let d=s?.attributes.max;a&&typeof d=="number"&&n.push(o("editor_setup_length",{count:d}))}else this._config?.checklist!==!1&&/(^|\n)\s*[-*+]\s+\[[ xX]\]/.test(i.note??"")&&n.push(o("editor_setup_checklist"));t.replaceChildren();for(let a of n){let s=document.createElement("li");s.textContent=a,t.append(s)}e.classList.toggle("hidden",n.length===0)}_removePage(){let e=this._pages().map(t=>({...t}));e.length<=1||(e.splice(this._pageIndex,1),this._pageIndex=Math.min(this._pageIndex,e.length-1),this._emit(this._withPages(this._config??{type:""},e)))}_movePage(e){let t=this._pages().map(n=>({...n})),o=this._pageIndex,i=o+e;i<0||i>=t.length||([t[o],t[i]]=[t[i],t[o]],this._pageIndex=i,this._emit(this._withPages(this._config??{type:""},t)))}_reorder(e,t){let o=this._pages().map(n=>({...n}));if(e<0||e>=o.length||t<0||t>=o.length)return;let[i]=o.splice(e,1);o.splice(t,0,i),this._pageIndex=t,this._emit(this._withPages(this._config??{type:""},o))}async _importFolder(){let e=this._hass,t=this._root.querySelector(".import-folder"),o=this._root.querySelector(".import-status");if(!e||!t||this._importing)return;let i=(s,d)=>A(this._lang,s,d),n=t.value.trim().replace(/^\/+|\/+$/g,""),a=n.startsWith($)?n:`${$}media_source/local${n?`/${n}`:""}`;this._importing=!0,o&&(o.textContent=i("editor_uploading"),o.classList.remove("error"));try{let d=((await e.callWS({type:"media_source/browse_media",media_content_id:a})).children??[]).filter(u=>u.media_class==="image"||(u.media_content_type??"").startsWith("image/")),l=this._pages().map(u=>({...u})),c=0;for(let u of d){if(this._slideCount(l)>=10)break;l.push({image:u.media_content_id}),c++}c&&(this._pageIndex=l.length-1,this._emit(this._withPages(this._config??{type:""},l))),o&&(o.textContent=c?i("editor_import_done",{count:c}):i("editor_import_none",{folder:n||"/media"}))}catch(s){o&&(o.textContent=`${i("editor_import_failed")}: ${s instanceof Error?s.message:String(s)}`,o.classList.add("error"))}finally{this._importing=!1;let s=this._root.querySelector(".import");s&&(s.disabled=!1)}}_renderAudioEditor(e){let t=this._root.querySelector(".audio-editor");if(!t||(t.classList.toggle("hidden",!e),!e))return;let o=n=>A(this._lang,n),i=(n,a)=>{let s=t.querySelector(n);s&&(s.textContent=a)};i(".audio-label",o("editor_audio")),i(".audio-help",o("editor_audio_help")),i(".record-btn span",o(this._recorder?"editor_stop":"editor_record")),i(".upload-audio span",o("editor_upload_audio")),t.querySelector(".record-btn")?.classList.toggle("active",!!this._recorder),this._updateAudioPreview()}_updateAudioPreview(){let e=this._root.querySelector(".audio-preview");if(!e)return;let t=this._page(),o;if(t.audio_entity&&this._hass){let n=this._hass.states[t.audio_entity];o=n&&n.state!=="unknown"?n.state:""}else o=typeof t.audio=="object"&&t.audio!==null?t.audio.media_content_id:t.audio;if(!o){e.removeAttribute("src");return}if(!o.startsWith($)){e.getAttribute("src")!==o&&(e.src=o);return}if(!this._hass)return;let i=o;this._hass.callWS({type:"media_source/resolve_media",media_content_id:i,expires:86400}).then(n=>{e.dataset.mediaId!==i&&(e.dataset.mediaId=i,e.src=n.url)}).catch(()=>e.removeAttribute("src"))}_setAudioStatus(e,t=!1){let o=this._root.querySelector(".audio-editor-status");o&&(o.textContent=e,o.classList.toggle("error",t))}async _uploadAudioFile(e,t="memo"){let o=this._hass;if(!o)return;let i=n=>A(this._lang,n);this._setAudioStatus(i("editor_uploading"));try{let n=this._config?.upload_folder??C.upload_folder,a=await Re(o,e,n,t),s={...this._page(),audio:a};delete s.kind,this._emit(this._withPage(this._pageIndex,s)),this._setAudioStatus(i("editor_upload_done"))}catch(n){let a=n instanceof U?n.code:"network",s=a==="too_large"?i("editor_upload_too_large"):a==="forbidden"?i("editor_upload_forbidden"):n instanceof Error?n.message:String(n);this._setAudioStatus(`${i("editor_upload_failed")}: ${s}`,!0)}}async _toggleRecord(){let e=(d,l)=>A(this._lang,d,l);if(this._recorder){this._recorder.state!=="inactive"&&this._recorder.stop();return}let t=window.MediaRecorder;if(!t||!navigator.mediaDevices?.getUserMedia){this._setAudioStatus(e("micUnsupported"),!0);return}let o;try{o=await navigator.mediaDevices.getUserMedia({audio:!0})}catch{this._setAudioStatus(e("micDenied"),!0);return}let i=Fe(),n=i?new t(o,{mimeType:i}):new t(o),a=[],s=Date.now();n.addEventListener("dataavailable",d=>{d.data.size>0&&a.push(d.data)}),n.addEventListener("stop",()=>{o.getTracks().forEach(d=>d.stop()),window.clearInterval(this._recordTimer),this._recorder=void 0,this._renderAudioEditor(!0),a.length&&this._uploadAudioFile(new Blob(a,{type:n.mimeType||i||"audio/webm"}),`memo-${Date.now()}`)}),this._recorder=n,n.start(),this._renderAudioEditor(!0),this._recordTimer=window.setInterval(()=>{let d=Math.round((Date.now()-s)/1e3);this._setAudioStatus(e("recording",{seconds:d})),d>=180&&this._recorder?.state!=="inactive"&&this._recorder?.stop()},500)}_applySectionState(e){for(let t of this._root.querySelectorAll("details.section")){let o=t.dataset.section;if(!o)continue;let i=this._openSections.get(o)??e[o]??!1;t.open!==i&&(t.open=i)}}_renderNoteBlock(e){let t=this._root.querySelector(".note-block"),o=this._noteText;if(!t||!o||(t.classList.toggle("hidden",!e),!e))return;let i=this._page().note??"";o.value!==i&&this._root.activeElement!==o?(o.value=i,this._renderNotePreview(i)):!o.value&&!i&&this._renderNotePreview("")}_renderNotePreview(e){let t=this._root.querySelector(".note-preview");if(t&&(t.replaceChildren(),!!e.trim()))if(customElements.get("ha-markdown")){let o=document.createElement("ha-markdown");o.setAttribute("breaks",""),o.breaks=!0,o.content=e,t.append(o)}else{let o=document.createElement("div");o.style.whiteSpace="pre-wrap",o.textContent=e,t.append(o)}}_commitNote(){let e=this._noteText;if(!e||!this._config)return;let t=e.value,o={...this._page()};(o.note??"")!==t&&(t?o.note=t:delete o.note,o.kind==="note"&&G(o)&&delete o.kind,this._emit(this._withPage(this._pageIndex,o)))}_updatePreviewCard(){let e=this._previewCard;if(!(!e||!this._config))try{e.setConfig({...this._config,type:this._config.type||`custom:${O}`}),this._hass&&(e.hass=this._hass)}catch{}}_selectPage(e){this._pageIndex=e,this._render()}_ensureForm(){customElements.get("ha-form")||window.loadCardHelpers?.().then(e=>{e.createCardElement({type:"entities",entities:[]}).constructor.getConfigElement?.()}).catch(()=>{})}_build(){this._ensureForm(),this._root.innerHTML=`<style>${Bt}${Xo}</style>${Go}`;let e=i=>this._root.querySelector(i)??void 0;this._pageForm=e(".page-form"),this._cardForm=e(".card-form"),this._chips=e(".chips"),this._preview=e(".preview"),this._previewImg=e(".preview img"),this._fileInput=e(".file"),this._status=e(".picture-actions .status"),this._clearButton=e(".clear"),this._uploadButton=e(".upload"),this._removePageButton=e(".remove-page"),this._moveLeftButton=e(".move-left"),this._moveRightButton=e(".move-right"),this._canvasImg=e(".marker-canvas img"),this._root.querySelector(".template-type")?.addEventListener("change",i=>{let n=i.currentTarget.value;n!=="shopping"&&n!=="family"&&n!=="maintenance"||(this._templateKind=n,this._templateEntity="",this._renderTemplates())}),this._root.querySelector(".template-entity")?.addEventListener("change",i=>{this._templateEntity=i.currentTarget.value,this._renderTemplates()}),this._root.querySelector(".apply-template")?.addEventListener("click",()=>this._applyTemplate()),this._root.querySelector(".marker-canvas")?.addEventListener("click",i=>this._onCanvasClick(i)),this._root.querySelector(".import")?.addEventListener("click",()=>{this._importFolder()}),this._root.querySelector(".import-folder")?.addEventListener("keydown",i=>{i.key==="Enter"&&this._importFolder()});let t=this._root.querySelector(".preview-card");t&&customElements.get(O)&&(this._previewCard=document.createElement(O),this._previewCard&&t.append(this._previewCard)),this._root.querySelector(".play")?.addEventListener("click",()=>this._previewCard?.flip()),this._root.querySelector(".record-btn")?.addEventListener("click",()=>{this._toggleRecord()});for(let i of this._root.querySelectorAll("details.section"))i.addEventListener("toggle",()=>{i.dataset.section&&this._openSections.set(i.dataset.section,i.open)});if(this._noteText=e(".note-text"),this._noteText){let i=this._noteText;this._root.querySelector(".note-block .md-toolbar-slot")?.append(_e(i,n=>A(this._lang,n))),i.addEventListener("input",()=>{this._renderNotePreview(i.value),window.clearTimeout(this._noteTimer),this._noteTimer=window.setTimeout(()=>this._commitNote(),400)}),i.addEventListener("blur",()=>{window.clearTimeout(this._noteTimer),this._commitNote()})}let o=this._root.querySelector(".audio-file");this._root.querySelector(".upload-audio")?.addEventListener("click",()=>o?.click()),o?.addEventListener("change",()=>{let i=o.files?.[0];o.value="",i&&this._uploadAudioFile(i)}),this._pageForm?.addEventListener("value-changed",this._onPageValueChanged),this._cardForm?.addEventListener("value-changed",this._onCardValueChanged),this._uploadButton?.addEventListener("click",()=>this._fileInput?.click()),this._fileInput?.addEventListener("change",()=>{let i=this._fileInput?.files?.[0];i&&this._upload(i),this._fileInput&&(this._fileInput.value="")}),this._clearButton?.addEventListener("click",()=>{this._emit(this._withPage(this._pageIndex,{...this._page(),image:void 0,image_entity:void 0}))}),this._removePageButton?.addEventListener("click",()=>this._removePage()),this._moveLeftButton?.addEventListener("click",()=>this._movePage(-1)),this._moveRightButton?.addEventListener("click",()=>this._movePage(1)),this._previewImg?.addEventListener("error",()=>{this._preview?.classList.remove("has-image")}),this._built=!0}_render(){if(!this._config)return;this._built||this._build();let e=(L,f)=>A(this._lang,L,f),t=(L,f)=>{let E=this._root.querySelector(L);E&&(E.textContent=f)};t(".pages-label",e("editor_pages")),t(".templates-label",e("editor_templates")),t(".templates-help",e("editor_templates_help")),t(".template-type-label",e("editor_template_type")),t(".template-entity-label",e("editor_template_entity")),t(".setup-label",e("editor_setup")),this._renderTemplates(),this._renderSetupGuidance(),t(".pages-help",e("editor_pages_help")),t(".picture-label",e("editor_section_picture")),t(".picture-actions .picture-help",e("editor_image_help")),t(".note-label",e("editor_note_editor")),t(".note-help",e("editor_note_editor_help")),t(".import-label",e("editor_import")),t(".import-help",e("editor_import_help")),t(".upload span",e("editor_upload")),t(".clear span",e("editor_clear")),t(".remove-page span",e("editor_remove_page")),t(".move-left span",e("editor_move_left")),t(".move-right span",e("editor_move_right"));let o=this._pages(),i=this._slideCount(o)>=10;this._chips&&(this._chips.replaceChildren(),o.forEach((L,f)=>{let E=this._kindOf(L),x=document.createElement("button");x.type="button",x.className=`chip${f===this._pageIndex?" active":""}`,x.dataset.kind=E;let M=document.createElement("ha-icon");M.setAttribute("icon",E==="note"?"mdi:note-text-outline":E==="audio"?"mdi:microphone-outline":E==="both"?"mdi:image-text":"mdi:image-outline");let D=document.createElement("span");D.textContent=`${f+1} · ${e(`editor_kind_${E}`)}`,x.append(M,D),x.title=e("editor_drag_hint"),x.addEventListener("click",()=>this._selectPage(f)),x.draggable=!0,x.addEventListener("dragstart",h=>{this._dragIndex=f,x.classList.add("dragging"),h.dataTransfer?.setData("text/plain",String(f)),h.dataTransfer&&(h.dataTransfer.effectAllowed="move")}),x.addEventListener("dragend",()=>{this._dragIndex=-1,x.classList.remove("dragging")}),x.addEventListener("dragover",h=>{this._dragIndex<0||this._dragIndex===f||(h.preventDefault(),x.classList.add("drop-target"))}),x.addEventListener("dragleave",()=>x.classList.remove("drop-target")),x.addEventListener("drop",h=>{h.preventDefault(),x.classList.remove("drop-target");let g=this._dragIndex>=0?this._dragIndex:Number(h.dataTransfer?.getData("text/plain"));this._dragIndex=-1,!(!Number.isInteger(g)||g===f)&&this._reorder(g,f)}),this._chips?.append(x)}));let n=this._root.querySelector(".add-row");if(n){n.replaceChildren();for(let L of["image","note","audio"]){let f=document.createElement("button");f.type="button",f.className=`chip add add-${L}`,f.innerHTML='<ha-icon icon="mdi:plus"></ha-icon><span></span>',f.querySelector("span").textContent=e(L==="note"?"editor_add_note":L==="audio"?"editor_add_audio":"editor_add_page"),f.disabled=i,f.addEventListener("click",()=>this._addPage(L)),n.append(f)}}let a=this._root.querySelector(".max-note");a&&(a.textContent=i?e("editor_max_slides"):"");let s=this._root.querySelector(".import-folder");s&&(s.placeholder=e("editor_import"),s.title=e("editor_import_help"),!s.value&&!s.dataset.touched&&(s.value=this._config?.upload_folder??C.upload_folder,s.addEventListener("input",()=>s.dataset.touched="1",{once:!0}))),t(".import span",e("editor_import_button"));let d=this._root.querySelector(".import");d&&(d.disabled=i||this._importing),t(".preview-label",e("editor_preview")),t(".preview-help",e("editor_preview_help")),t(".play span",e("editor_play")),this._updatePreviewCard();let l=this._kindOf(this._page()),c=this._page(),u=l==="image"||ae(c),p=l==="audio"||ce(c),y=l!=="audio"||G(c);this._root.querySelector(".picture")?.classList.toggle("hidden",!u),this._renderMarkers(u),this._renderAudioEditor(p),this._renderNoteBlock(y),this._applySectionState({templates:!1,picture:!0,markers:Array.isArray(c.markers)&&c.markers.length>0,note:l!=="image",audio:!0,import:!1,preview:!0}),this._removePageButton?.classList.toggle("hidden",o.length<=1),this._moveLeftButton?.classList.toggle("hidden",o.length<=1||this._pageIndex===0),this._moveRightButton?.classList.toggle("hidden",o.length<=1||this._pageIndex>=o.length-1);let k=L=>{let f=`editor_${L.name}_help`,E=e(f);return E===f?"":E},w={actions_help:"editor_actions_help",visible_help:"editor_visible_help",page_actions_help:"editor_page_actions_help"},P=L=>e(w[L.name]??`editor_${L.name}`);this._pageForm&&(this._pageForm.hass=this._hass,this._pageForm.schema=this._pageSchema(o.length>1),this._pageForm.data=this._pageData(),this._pageForm.computeLabel=P,this._pageForm.computeHelper=k),this._cardForm&&(this._cardForm.hass=this._hass,this._cardForm.schema=this._cardSchema(),this._cardForm.data=this._cardData(),this._cardForm.computeLabel=P,this._cardForm.computeHelper=k),this._updatePreview()}_pageSchema(e){let t=s=>A(this._lang,s),o=[],i=this._page(),n=this._kindOf(i),a=(s,d,l,c)=>({name:s,type:"expandable",flatten:!0,icon:d,title:t(`editor_section_${s}`),expanded:l,schema:c});if(e&&o.push({name:"page_title",selector:{text:{}}}),(n==="image"||ae(i))&&o.push(a("picture","mdi:image-outline",!0,[{name:"image",selector:{text:{}}},{name:"image_entity",selector:{entity:{filter:[{domain:"image"},{domain:"camera"},{domain:"person"},{domain:"input_text"},{domain:"text"}]}}}])),(n!=="audio"||G(i))&&o.push(a("note","mdi:note-text-outline",n==="note"||n==="both",[{name:"todo_entity",selector:{entity:{filter:[{domain:"todo"}]}}},...i.todo_entity?[{name:"todo_suggestions",selector:{text:{}}}]:[],{name:"note_entity",selector:{entity:{}}},{name:"note_attribute",selector:{attribute:{}},context:{filter_entity:"note_entity"}},{name:"qr",selector:{text:{}}},{name:"qr_entity",selector:{entity:{}}}])),n!=="audio"||G(i)){let s=Array.isArray(i.calendar_entity)?i.calendar_entity.length>0:!!i.calendar_entity,d=!!(i.countdown||i.countdown_entity);o.push(a("dates","mdi:calendar-clock",s||d,[{name:"calendar_entity",selector:{entity:{filter:[{domain:"calendar"}],multiple:!0}}},...s?[{name:"calendar_days",selector:{number:{min:1,max:62,step:1,mode:"box",unit_of_measurement:"d"}}}]:[],{name:"countdown",selector:{date:{}}},{name:"countdown_entity",selector:{entity:{}}},...d?[{name:"countdown_repeat",selector:{select:{mode:"dropdown",options:Ee.map(l=>({value:l,label:t(`countdown_repeat_${l}`)}))}}}]:[]]))}return(n==="audio"||ce(i))&&o.push(a("audio","mdi:microphone-outline",!0,[{name:"audio",selector:{text:{}}},{name:"audio_entity",selector:{entity:{filter:[{domain:"input_text"},{domain:"text"}]}}}])),o.push(a("display","mdi:palette-outline",!!(i.expires||i.starts||i.color),[{name:"starts",selector:{date:{}}},{name:"expires",selector:{date:{}}},{name:"display_grid",type:"grid",flatten:!0,schema:[{name:"color",selector:{select:{mode:"dropdown",custom_value:!0,options:[{value:"",label:t("color_none")},...Object.keys(he).map(s=>({value:s,label:t(`color_${s}`)}))]}}},{name:"text_color",selector:{select:{mode:"dropdown",custom_value:!0,options:[{value:"",label:t("text_color_auto")},{value:"light",label:t("text_color_light")},{value:"dark",label:t("text_color_dark")}]}}}]}]),a("visibility","mdi:eye-outline",!!i.visible,[{name:"visible_entity",selector:{entity:{}}},{name:"visible_state",selector:{text:{}}},{name:"visible_weekdays",selector:{select:{multiple:!0,mode:"list",options:Me.map(s=>({value:s,label:t(`weekday_${s}`)}))}}},{name:"visible_window",type:"grid",flatten:!0,schema:[{name:"visible_after",selector:{time:{}}},{name:"visible_before",selector:{time:{}}}]},{name:"visible_help",type:"constant",value:""}]),a("page_actions","mdi:gesture-tap",!!(i.hold_action||i.double_tap_action),[{name:"page_actions_help",type:"constant",value:""},{name:"hold_action",selector:{ui_action:{actions:qe,default_action:"none"}}},{name:"double_tap_action",selector:{ui_action:{actions:qe,default_action:"none"}}}])),o}_cardSchema(){let e=n=>A(this._lang,n),t=(n,a)=>n.map(s=>({value:s,label:e(`${a}_${s}`)})),o=(n,a)=>({name:n,type:"grid",flatten:!0,schema:a}),i=(n,a,s,d,l)=>({name:n,type:"expandable",flatten:!0,icon:a,title:s,expanded:d,schema:l});return[{name:"title",selector:{text:{}}},i("appearance","mdi:palette-outline",e("editor_appearance"),!0,[o("appearance_layout",[{name:"layout",selector:{select:{mode:"dropdown",options:t(ve,"layout")}}},{name:"columns",selector:{number:{min:0,max:8,step:1,mode:"box"}}}]),o("appearance_grid",[{name:"transition",selector:{select:{mode:"dropdown",options:t(ee,"transition")}}},{name:"direction",selector:{select:{mode:"dropdown",options:t(te,"direction")}}},{name:"default_side",selector:{select:{mode:"dropdown",options:t(oe,"side")}}},{name:"aspect_ratio",selector:{select:{mode:"dropdown",custom_value:!0,options:ft.map(n=>({value:n,label:n==="auto"?e("ratio_auto"):n}))}}},{name:"image_fit",selector:{select:{mode:"dropdown",options:t(ye,"fit")}}},{name:"duration",selector:{number:{min:0,max:5e3,step:50,mode:"box",unit_of_measurement:"ms"}}}]),o("appearance_toggles",[{name:"show_title",selector:{boolean:{}}},{name:"show_hint",selector:{boolean:{}}},{name:"show_updated",selector:{boolean:{}}},{name:"ken_burns",selector:{boolean:{}}}]),o("appearance_notes",[{name:"note_style",selector:{select:{mode:"dropdown",options:t(xe,"note_style")}}},{name:"sticky_color",selector:{select:{mode:"dropdown",custom_value:!0,options:[{value:"",label:e("sticky_color_default")},...Object.keys(he).map(n=>({value:n,label:e(`color_${n}`)}))]}}},{name:"expired_slides",selector:{select:{mode:"dropdown",options:t(we,"expired")}}}])]),i("navigation","mdi:swap-horizontal",e("editor_section_navigation"),!1,[o("navigation_grid",[{name:"auto_flip",selector:{number:{min:0,max:3600,step:1,mode:"box",unit_of_measurement:"s"}}},{name:"show_navigation",selector:{boolean:{}}},{name:"swipe",selector:{boolean:{}}},{name:"hover_flip",selector:{boolean:{}}}])]),i("notes","mdi:format-list-checks",e("editor_section_notes"),!1,[o("notes_grid",[{name:"checklist",selector:{boolean:{}}},{name:"checklist_writeback",selector:{boolean:{}}},{name:"todo_add",selector:{boolean:{}}},{name:"todo_show_completed",selector:{boolean:{}}},{name:"show_history",selector:{boolean:{}}},{name:"show_expand",selector:{boolean:{}}}]),{name:"todo_sort",selector:{select:{mode:"dropdown",options:t(ke,"todo_sort")}}}]),i("upload_settings","mdi:folder-image",e("editor_upload_settings"),!1,[{name:"upload_target",selector:{select:{mode:"dropdown",options:t(Yo,"upload_target")}}},{name:"upload_folder",selector:{text:{}}},o("upload_grid",[{name:"upload_max_size",selector:{number:{min:0,max:8e3,step:10,mode:"box",unit_of_measurement:"px"}}},{name:"upload_crop",selector:{boolean:{}}},{name:"show_camera",selector:{boolean:{}}},{name:"show_record",selector:{boolean:{}}}])]),i("actions","mdi:gesture-tap",e("editor_section_actions"),!1,[{name:"actions_help",type:"constant",value:""},{name:"hold_action",selector:{ui_action:{actions:qe,default_action:"none"}}},{name:"double_tap_action",selector:{ui_action:{actions:qe,default_action:"none"}}}])]}_pageData(){let e=this._page(),t=typeof e.image=="object"&&e.image!==null?e.image.media_content_id:e.image??"";return{page_title:e.title??"",image:t,image_entity:e.image_entity??"",note:e.note??"",note_entity:e.note_entity??"",note_attribute:e.note_attribute??"",todo_entity:e.todo_entity??"",expires:e.expires??"",starts:e.starts??"",color:e.color??"",text_color:e.text_color??"",qr:e.qr??"",qr_entity:e.qr_entity??"",calendar_entity:Array.isArray(e.calendar_entity)?e.calendar_entity:e.calendar_entity?[e.calendar_entity]:[],calendar_days:e.calendar_days??7,countdown:e.countdown??"",countdown_entity:e.countdown_entity??"",countdown_repeat:e.countdown_repeat??"none",todo_suggestions:Array.isArray(e.todo_suggestions)?e.todo_suggestions.join(", "):e.todo_suggestions??"",visible_weekdays:ne(se(e)?.weekdays),visible_after:se(e)?.after??"",visible_before:se(e)?.before??"",audio:typeof e.audio=="object"&&e.audio!==null?e.audio.media_content_id:e.audio??"",audio_entity:e.audio_entity??"",visible_entity:se(e)?.entity??"",visible_state:so(se(e)?.state),hold_action:e.hold_action??{action:"none"},double_tap_action:e.double_tap_action??{action:"none"}}}_cardData(){let e=this._config??{type:""},t={...C,...dt};for(let[o,i]of Object.entries(e))lt.includes(o)||de.includes(o)&&o!=="title"||(t[o]=i);return t}_onPageValueChanged=e=>{if(e.stopPropagation(),!this._config)return;let t=e.detail.value??{},o={...this._page()},i=["visible_entity","visible_state","visible_weekdays","visible_after","visible_before"];for(let[n,a]of Object.entries(t)){if(i.includes(n))continue;let s=n==="page_title"?"title":n;if(!de.includes(s)||s==="kind"||s==="markers")continue;let d=(s==="hold_action"||s==="double_tap_action")&&a?.action==="none",l=s==="calendar_days"&&Number(a)===7||s==="countdown_repeat"&&a==="none"||Array.isArray(a)&&a.length===0;if(a==null||a===""||d||l)delete o[s];else if(s==="todo_suggestions"||s==="calendar_entity"){let c=(Array.isArray(a)?a:String(a).split(",")).map(u=>String(u).trim()).filter(Boolean);c.length?s==="calendar_entity"?o.calendar_entity=c.length===1?c[0]:c:o.todo_suggestions=c:delete o[s]}else o[s]=a}if(i.some(n=>n in t)){let n=se(o),a=Array.isArray(o.visible)?o.visible.slice(1):[],s=String(t.visible_entity??n?.entity??"").trim(),d=String(t.visible_state??so(n?.state)).trim(),l=ne("visible_weekdays"in t?t.visible_weekdays:n?.weekdays),c=w=>String(w??"").trim().replace(/^(\d{1,2}:\d{2}):00$/,"$1"),u=c("visible_after"in t?t.visible_after:n?.after),p=c("visible_before"in t?t.visible_before:n?.before),y={};s&&(y.entity=s,d?y.state=d.includes(",")?d.split(",").map(w=>w.trim()).filter(Boolean):d:n?.entity===s&&n.state_not!==void 0&&(y.state_not=n.state_not),n?.entity===s&&n.attribute&&(y.attribute=n.attribute)),l.length&&l.length<7&&(y.weekdays=l),u&&(y.after=u),p&&(y.before=p);let k=[...Object.keys(y).length?[y]:[],...a];k.length?o.visible=k.length===1?k[0]:k:delete o.visible}o.kind==="note"&&G(o)&&delete o.kind,o.kind==="image"&&ae(o)&&delete o.kind,this._emit(this._withPage(this._pageIndex,o))};_onCardValueChanged=e=>{if(e.stopPropagation(),!this._config)return;let t=e.detail.value??{},o={...this._config};for(let[i,n]of Object.entries(t)){if(i==="type"||lt.includes(i)||de.includes(i)&&i!=="title")continue;let a=i in C?C[i]:dt[i],s=(i in C||i in dt)&&(n===a||typeof n=="object"&&n!==null&&JSON.stringify(n)===JSON.stringify(a));n==null||n===""||s?delete o[i]:o[i]=n}this._emit(o)};_emit(e){let t={};for(let[o,i]of Object.entries(e))i!=null&&i!==""&&(t[o]=i);this._config=t,this._render(),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:!0,composed:!0}))}async _upload(e){let t=this._hass;if(!t||this._uploading)return;let o=i=>A(this._lang,i);this._uploading=!0,this._setStatus(o("editor_uploading"),!1),this._uploadButton&&(this._uploadButton.disabled=!0);try{let i=this._config??{},n=await Oe(t,e,{target:i.upload_target==="media"?"media":"image",folder:i.upload_folder??C.upload_folder,maxSize:i.upload_max_size??C.upload_max_size,cropAspect:i.upload_crop?pe(i.aspect_ratio??C.aspect_ratio)??void 0:void 0});this._emit(this._withPage(this._pageIndex,{...this._page(),image:n,image_entity:void 0})),this._setStatus(o("editor_upload_done"),!1)}catch(i){let n=i instanceof U?i.code:"network",a=n==="too_large"?o("editor_upload_too_large"):n==="forbidden"?o("editor_upload_forbidden"):i instanceof Error?i.message:String(i);this._setStatus(`${o("editor_upload_failed")}: ${a}`,!0)}finally{this._uploading=!1,this._uploadButton&&(this._uploadButton.disabled=!1)}}_markers(){let e=this._page().markers;return Array.isArray(e)?e.map(t=>({...t})):[]}_setMarkers(e){let t={...this._page()};e.length?t.markers=e:delete t.markers,this._emit(this._withPage(this._pageIndex,t))}_onCanvasClick(e){if(e.target.closest(".pin"))return;let o=this._canvasImg;if(!o||!o.getAttribute("src"))return;let i=o.getBoundingClientRect();if(!i.width||!i.height)return;let n=Math.round(Math.min(100,Math.max(0,(e.clientX-i.left)/i.width*100))*10)/10,a=Math.round(Math.min(100,Math.max(0,(e.clientY-i.top)/i.height*100))*10)/10,s=this._markers();if(this._selectedMarker>=0&&this._selectedMarker<s.length)s[this._selectedMarker]={...s[this._selectedMarker],x:n,y:a};else{if(s.length>=20)return;s.push({x:n,y:a}),this._selectedMarker=s.length-1}this._setMarkers(s)}_renderMarkers(e){let t=this._root.querySelector(".markers-editor"),o=this._root.querySelector(".marker-canvas .pins"),i=this._root.querySelector(".marker-list");if(!t||!o||!i)return;let n=u=>A(this._lang,u),a=this._page(),s=!!a.image||!!a.image_entity;if(t.classList.toggle("hidden",!e||!s),!e||!s)return;let d=t.querySelector(".markers-label"),l=t.querySelector(".markers-help");d&&(d.textContent=n("editor_markers")),l&&(l.textContent=n("editor_markers_help"));let c=this._markers();if(this._selectedMarker>=c.length&&(this._selectedMarker=-1),o.replaceChildren(),i.replaceChildren(),c.forEach((u,p)=>{let y=document.createElement("button");y.type="button",y.className=`pin${p===this._selectedMarker?" selected":""}`,y.style.left=`${u.x}%`,y.style.top=`${u.y}%`,y.textContent=String(p+1),y.addEventListener("click",f=>{f.stopPropagation(),this._selectedMarker=this._selectedMarker===p?-1:p,this._renderMarkers(!0)}),o.append(y);let k=document.createElement("div");k.className=`marker-row${p===this._selectedMarker?" selected":""}`;let w=document.createElement("button");w.type="button",w.className="marker-number",w.textContent=String(p+1),w.addEventListener("click",()=>{this._selectedMarker=this._selectedMarker===p?-1:p,this._renderMarkers(!0)});let P=(f,E)=>{let x=document.createElement("input");return x.type="text",x.className=`marker-${f}`,x.placeholder=E,x.value=u[f]??"",x.addEventListener("change",()=>{let M=this._markers(),D=x.value.trim();D?M[p]={...M[p],[f]:D}:delete M[p][f],this._setMarkers(M)}),x},L=document.createElement("button");L.type="button",L.className="icon-button",L.title=n("editor_marker_remove"),L.innerHTML='<ha-icon icon="mdi:close"></ha-icon>',L.addEventListener("click",()=>{let f=this._markers();f.splice(p,1),this._selectedMarker=-1,this._setMarkers(f)}),k.append(w,P("label",n("editor_marker_label")),P("icon",n("editor_marker_icon")),P("entity",n("editor_marker_entity")),L),i.append(k)}),!c.length){let u=document.createElement("div");u.className="marker-empty",u.textContent=n("editor_marker_none"),i.append(u)}}_setStatus(e,t){this._status&&(this._status.textContent=e,this._status.classList.toggle("error",t))}_updatePreview(){let e=this._previewImg,t=this._preview;if(!e||!t||!this._config)return;let o=this._page(),i=++this._previewToken,n=d=>{i===this._previewToken&&(d?(e.src=d,t.classList.add("has-image"),this._canvasImg&&(this._canvasImg.src=d)):(e.removeAttribute("src"),t.classList.remove("has-image"),this._canvasImg?.removeAttribute("src")),this._clearButton?.classList.toggle("hidden",!d&&!o.image_entity))},a=o.image;if(o.image_entity&&this._hass){let d=this._hass.states[o.image_entity],l=o.image_entity.split(".")[0];if(l==="input_text"||l==="text")a=d&&d.state!=="unknown"?d.state:"";else{let c=d?.attributes.entity_picture;n(typeof c=="string"?c:"");return}}let s=typeof a=="object"&&a!==null?a.media_content_id:typeof a=="string"&&a.startsWith($)?a:void 0;if(!s){n(typeof a=="string"?a:"");return}if(!this._hass){n("");return}this._hass.callWS({type:"media_source/resolve_media",media_content_id:s,expires:86400}).then(d=>n(d.url)).catch(()=>n(""))}};function se(r){let e=r.visible;return Array.isArray(e)?e[0]:e}function so(r){return Array.isArray(r)?r.join(", "):r??""}function ct(r){let e={};for(let t of de){let o=r[t];o!=null&&o!==""&&(e[t]=o)}return e}customElements.get(O)||customElements.define(O,$e);customElements.get(le)||customElements.define(le,Ve);window.customCards=window.customCards??[];window.customCards.some(r=>r.type===O)||window.customCards.push({type:O,name:ht,description:mt,preview:!0,documentationURL:gt});console.info(`%c Pinboard %c ${be} `,"color: #fff; background: #2c5364; font-weight: 600; border-radius: 4px 0 0 4px; padding: 2px 6px;","color: #2c5364; background: #e6f0f3; font-weight: 500; border-radius: 0 4px 4px 0; padding: 2px 6px;");export{$e as PinboardCard,Ve as PinboardCardEditor};
