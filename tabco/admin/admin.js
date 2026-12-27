(() => {
  const $ = (id) => document.getElementById(id);
  const state = { tab: document.body.dataset.defaultTab || "overview", leads: [], orders: [], emails: [], activities: [], editingOrder: null, editingEmail: null, editingActivity: null, emailChat: [] };
  const titles = { overview:"نمای کلی", leads:"مشتری‌ها و سرنخ‌ها", orders:"مدیریت سفارش‌ها", emails:"مرکز ایمیل‌ها", activity:"تاریخچه فعالیت‌ها" };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const date = (v) => { if (!v) return "—"; const d = new Date(v); return Number.isNaN(d.getTime()) ? esc(v) : d.toLocaleString("fa-IR",{dateStyle:"medium",timeStyle:"short"}); };
  const toast = (message, bad=false) => { const el=$("toast"); el.textContent=message; el.style.background=bad?"#3b2527":"#20342d"; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),3200); };
  async function api(path, options={}, timeoutMs=30000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch("/api/admin/"+path, { credentials:"same-origin", ...options, signal:controller.signal, headers:{ "Content-Type":"application/json", ...(options.headers||{}) } });
      const data = await response.json().catch(error=>{ if(controller.signal.aborted) throw error; return {}; });
      if (!response.ok) throw new Error(data.error || data.detail || ("HTTP "+response.status));
      return data;
    } catch (error) {
      if (controller.signal.aborted) throw new Error("سرور در "+Math.round(timeoutMs/1000)+" ثانیه پاسخ نداد. لطفاً اتصال و وضعیت API را بررسی کن.");
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
  const payload = (form) => Object.fromEntries(new FormData(form).entries());
  const orderStatusLabel = (value) => ({ "Needs Details":"نیازمند تکمیل اطلاعات", "Quotation":"پیش‌فاکتور", "Confirmed":"تأییدشده", "Production":"در حال تولید", "Completed":"تکمیل‌شده", "Cancelled":"لغوشده" }[value] || value || "—");
  function showAuth() { $("authScreen").hidden=false; $("appContent").hidden=true; $("logoutBtn").hidden=true; $("adminUser").textContent="مدیر"; state.editingOrder=null; state.editingEmail=null; }
  function showApp(user, overview) { $("authScreen").hidden=true; $("appContent").hidden=false; $("logoutBtn").hidden=false; $("adminUser").textContent=user?.username||"مدیر"; activateTab(state.tab); if(overview) renderOverview(overview); else loadOverview().catch(e=>toast(e.message,true)); }
  function activateTab(tab) {
    state.tab=tab;
    document.querySelectorAll(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+tab));
    $("pageTitle").textContent=titles[tab]||"مرکز مدیریت";
    if(tab==="leads") loadLeads().catch(e=>toast(e.message,true));
    if(tab==="orders") loadOrders().catch(e=>toast(e.message,true));
    if(tab==="emails") loadEmails().catch(e=>toast(e.message,true));
    if(tab==="activity") loadActivity().catch(e=>toast(e.message,true));
  }
  function renderOverview(d) {
    $("statLeads").textContent=d.stats.leads;
    $("statOrders").textContent=d.stats.orders;
    $("statDrafts").textContent=d.stats.drafts;
    $("statSent").textContent=d.stats.sent;
    $("recentActivity").innerHTML=d.recent.length?d.recent.map(a=>activityHtml(a)).join(""):'<div class="empty-state">هنوز فعالیتی ثبت نشده است.</div>';
  }
  async function loadOverview() {
    const d=await api("overview");
    renderOverview(d);
  }
  function activityHtml(a, actions=false) {
    return '<div class="activity-row"><span class="activity-date">'+date(a.activity_date)+'</span><div><b>'+esc(a.activity_type)+'</b><p>'+esc(a.message_summary||"—")+(a.outcome?" · "+esc(a.outcome):"")+'</p></div><span class="status-chip">'+esc(a.contact_channel||"ثبت سیستمی")+'</span>'+(actions?'<div class="activity-actions"><button class="table-action" data-edit-activity="'+esc(a.activity_id)+'">ویرایش</button><button class="table-action danger" data-delete-activity="'+esc(a.activity_id)+'">حذف</button></div>':'')+'</div>';
  }
  async function loadLeads() {
    const q=encodeURIComponent($("leadSearch").value.trim());
    const d=await api("leads?q="+q); state.leads=d.leads||[];
    $("leadsTable").innerHTML=state.leads.length?state.leads.map(l=>'<tr><td><b>'+esc(l.company_name)+'</b><br><small>'+esc(l.city||l.country||"")+'</small></td><td>'+esc(l.contact_name||"—")+'</td><td>'+esc(l.contact_email||"—")+'</td><td><span class="status-chip">'+esc(l.lead_status)+'</span></td><td>'+esc(l.order_count)+'</td><td>'+date(l.updated_at)+'</td><td><button class="table-action" data-lead="'+esc(l.lead_id)+'">جزئیات ←</button></td></tr>').join(""):'<tr><td colspan="7" class="empty-state">مشتری‌ای مطابق جستجو پیدا نشد.</td></tr>';
    $("leadsTable").querySelectorAll("[data-lead]").forEach(b=>b.addEventListener("click",()=>loadLeadDetail(b.dataset.lead)));
    fillLeadSelects();
  }
  async function loadLeadDetail(id) {
    try {
      const d=await api("leads/"+encodeURIComponent(id)), l=d.lead;
      $("leadDetail").hidden=false;
      $("leadDetail").innerHTML='<div class="panel-heading"><div><span class="eyebrow">CUSTOMER PROFILE</span><h3>'+esc(l.company_name)+'</h3></div><div><button class="table-action" id="editLeadBtn">ویرایش مشتری</button> <button class="icon-close" id="closeLeadDetail">×</button></div></div><div class="detail-grid">'+[
        ["نام مخاطب",l.contact_name],["ایمیل",l.contact_email],["تلفن",l.phone],["وب‌سایت",l.website],["موقعیت",(l.city||"")+" "+(l.country||"")],["وضعیت",l.lead_status],["اولویت",l.priority],["یادداشت",l.notes]
      ].map(([k,v])=>'<div class="detail-item"><small>'+esc(k)+'</small><b>'+esc(v||"—")+'</b></div>').join("")+'</div><h3>سفارش‌های مشتری</h3>'+((d.orders||[]).map(o=>'<p>'+esc(o.order_id)+' · '+esc(o.shipping_status)+' · '+esc(o.product||"")+'</p>').join("")||'<p class="muted">سفارشی ثبت نشده است.</p>')+'<h3>تاریخچه ارتباطات</h3>'+((d.activities||[]).map(activityHtml).join("")||'<p class="muted">فعالیتی ثبت نشده است.</p>')+'<h3>ایمیل‌ها</h3>'+((d.emails||[]).map(e=>'<p>'+esc(e.email_subject)+' · '+esc(e.send_status)+' · '+date(e.created_at)+'</p>').join("")||'<p class="muted">ایمیلی ثبت نشده است.</p>');
      $("closeLeadDetail").onclick=()=>{$("leadDetail").hidden=true;};
      $("editLeadBtn").onclick=()=>{
        const fields=[["company_name","نام شرکت"],["contact_name","نام مخاطب"],["contact_email","ایمیل"],["phone","تلفن"],["website","وب‌سایت"],["country","کشور"],["city","شهر"],["lead_status","وضعیت"],["priority","اولویت"],["notes","یادداشت"]];
        const form=document.createElement("form");form.className="form-grid";form.id="leadEditForm";
        form.innerHTML=fields.map(([k,label])=>'<label>'+label+'<input name="'+k+'" value="'+esc(l[k]||"")+'"></label>').join("")+'<div class="form-actions wide"><button class="btn-primary" type="submit">ذخیره تغییرات</button></div>';
        $("leadDetail").append(form);
        form.onsubmit=async ev=>{ev.preventDefault();try{await api("leads/"+encodeURIComponent(l.lead_id),{method:"PATCH",body:JSON.stringify(payload(form))});toast("اطلاعات مشتری به‌روزرسانی شد.");await loadLeads();await loadLeadDetail(l.lead_id);}catch(err){toast(err.message,true);}};
      };
    } catch(e){toast(e.message,true);}
  }
  async function loadOrders() {
    const q=encodeURIComponent($("orderSearch").value.trim());
    const d=await api("orders?q="+q); state.orders=d.orders||[];
    $("ordersTable").innerHTML=state.orders.length?state.orders.map(o=>'<tr><td><b>'+esc(o.order_id)+'</b></td><td>'+esc(o.customer_name)+'</td><td>'+esc(o.product||"—")+'</td><td><span class="status-chip">'+esc(orderStatusLabel(o.order_status))+'</span></td><td><span class="status-chip '+(o.shipping_status==="Delivered"?"good":o.shipping_status==="In Transit"?"warn":"")+'">'+esc(o.shipping_status)+'</span></td><td>'+esc(o.tracking_number||"—")+'</td><td>'+date(o.updated_at)+'</td><td><button class="table-action" data-edit-order="'+esc(o.order_id)+'">ویرایش</button> · <button class="table-action" data-archive-order="'+esc(o.order_id)+'">بایگانی</button></td></tr>').join(""):'<tr><td colspan="8" class="empty-state">هنوز سفارشی ثبت نشده است.</td></tr>';
    $("ordersTable").querySelectorAll("[data-edit-order]").forEach(b=>b.onclick=()=>editOrder(b.dataset.editOrder));
    $("ordersTable").querySelectorAll("[data-archive-order]").forEach(b=>b.onclick=()=>archiveOrder(b.dataset.archiveOrder));
    fillLeadSelects();
  }
  function fillLeadSelects() {
    ["orderLead","emailLead","activityLead"].forEach(id=>{const el=$(id);if(!el)return;const old=el.value;const first=id==="orderLead"?"<option value=''>بدون اتصال</option>":id==="activityLead"?"<option value=''>انتخاب مشتری (اختیاری)</option>":"<option value=''>انتخاب مشتری</option>";el.innerHTML=first+state.leads.map(l=>'<option value="'+esc(l.lead_id)+'">'+esc(l.company_name)+' — '+esc(l.contact_name||l.contact_email||"")+'</option>').join("");if(old)el.value=old;});
  }
  function openOrderEditor(order) {
    state.editingOrder=order?.order_id||null;
    const form=$("orderForm"); form.reset();
    $("orderFormTitle").textContent=order?"ویرایش سفارش "+order.order_id:"ثبت سفارش جدید";
    if(order) Object.entries(order).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v??"";});
    $("orderEditor").hidden=false; $("orderEditor").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function editOrder(id) { const order=state.orders.find(o=>o.order_id===id); if(order)openOrderEditor(order); }
  async function archiveOrder(id) {
    if(!confirm("این سفارش بایگانی شود؟ سوابق آن حذف نخواهد شد."))return;
    try{await api("orders/"+encodeURIComponent(id),{method:"DELETE"});toast("سفارش بایگانی شد.");await loadOrders();await loadOverview();}catch(e){toast(e.message,true);}
  }
  async function loadEmails() {
    const d=await api("emails");state.emails=d.emails||[];
    $("emailsTable").innerHTML=state.emails.length?state.emails.map(e=>'<tr><td>'+esc(e.company_name||e.contact_name||e.lead_id)+'</td><td>'+esc(e.recipient_email)+'</td><td>'+esc(e.email_subject||"(بدون موضوع)")+'</td><td>'+esc(e.email_number)+'</td><td><span class="status-chip '+(e.send_status==="Sent"?"good":"warn")+'">'+esc(e.send_status)+'</span></td><td>'+date(e.created_at)+'</td><td><button class="table-action" data-edit-email="'+esc(e.email_id)+'" >'+ (e.send_status==="Draft"?"ویرایش":"مشاهده")+'</button></td></tr>').join(""):'<tr><td colspan="7" class="empty-state">هنوز ایمیلی ثبت نشده است.</td></tr>';
    $("emailsTable").querySelectorAll("[data-edit-email]").forEach(b=>b.onclick=()=>editEmail(b.dataset.editEmail));
    fillLeadSelects();
  }
  function openEmailEditor(email) {
    state.editingEmail=email?.email_id||null;
    state.emailChat=[];
    renderEmailChat();
    const f=$("emailForm");f.reset();
    if(email){f.elements.lead_id.value=email.lead_id;f.elements.email_subject.value=email.email_subject||"";f.elements.email_body.value=email.email_body||"";}
    $("emailRecipient").value=email?.recipient_email||"";
    const readOnly=email?.send_status==="Sent";
    f.elements.lead_id.disabled=readOnly;
    f.elements.email_subject.readOnly=readOnly;
    f.elements.email_body.readOnly=readOnly;
    f.querySelector('button[type="submit"]').hidden=readOnly;
    $("sendEmailBtn").hidden=readOnly || !email?.email_id;
    $("generateEmailBtn").hidden=readOnly;
    $("emailChat").hidden=readOnly;
    $("emailAiStatus").textContent=readOnly?"این ایمیل ارسال شده و فقط قابل مشاهده است.":"پیش‌نویس را بررسی و ویرایش کن؛ ارسال فقط با تأیید خودت انجام می‌شود.";
    $("emailEditor").querySelector("h3").textContent=readOnly?"مشاهده ایمیل ارسال‌شده":"ویرایش پیش‌نویس";
    $("emailEditor").hidden=false;$("emailEditor").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function editEmail(id){
    try{
      // The email list can load before the lead list. Populate customer options
      // before assigning the email's lead_id to the select element.
      await loadLeadOptions();
      const email=state.emails.find(e=>e.email_id===id);
      if(!email)return;
      openEmailEditor(email);
      if(email.lead_id && $("emailLead").value!==email.lead_id){
        toast("مشتری مرتبط با این ایمیل در فهرست مشتری‌ها پیدا نشد؛ بخش مشتری‌ها و API را بررسی کن.",true);
      }
    }catch(e){toast(e.message,true);}
  }
  async function loadActivity(){
    const d=await api("activity");
    state.activities=d.activities||[];
    $("allActivity").innerHTML=state.activities.map(a=>activityHtml(a,true)).join("")||'<div class="empty-state">فعالیتی ثبت نشده است.</div>';
    $("allActivity").querySelectorAll("[data-edit-activity]").forEach(b=>b.onclick=()=>openActivityEditor(state.activities.find(a=>a.activity_id===b.dataset.editActivity)));
    $("allActivity").querySelectorAll("[data-delete-activity]").forEach(b=>b.onclick=()=>deleteActivity(b.dataset.deleteActivity));
  }
  async function openActivityEditor(activity=null){
    await loadLeadOptions();
    const form=$("activityForm");
    form.reset();
    state.editingActivity=activity?.activity_id||null;
    if(activity){
      for(const key of ["lead_id","order_id","activity_type","contact_channel","message_summary","outcome","next_action","next_action_date","notes"])
        if(form.elements[key]) form.elements[key].value=activity[key]??"";
    }
    form.querySelector('[type="submit"]').textContent=activity?"ذخیره تغییرات":"ثبت در تاریخچه";
    $("activityFormPanel").hidden=false;
    $("activityFormPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
  }
  async function deleteActivity(id){
    if(!confirm("این رکورد از تاریخچه فعالیت‌ها حذف شود؟ این کار قابل بازگشت نیست."))return;
    try{await api("activity/"+encodeURIComponent(id),{method:"DELETE"});toast("رکورد تاریخچه حذف شد.");await loadActivity();await loadOverview();}
    catch(e){toast(e.message,true);}
  }
  async function loadLeadOptions(){if(!state.leads.length){const d=await api("leads");state.leads=d.leads||[];}fillLeadSelects();}
  document.querySelectorAll(".side-link").forEach(b=>b.onclick=()=>activateTab(b.dataset.tab));
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>activateTab(b.dataset.go));
  $("newLeadBtn").onclick=()=>$("leadEditor").hidden=false;
  $("closeLeadEditor").onclick=$("cancelLead").onclick=()=>$("leadEditor").hidden=true;
  $("leadForm").onsubmit=async e=>{e.preventDefault();try{await api("leads",{method:"POST",body:JSON.stringify(payload(e.currentTarget))});e.currentTarget.reset();$("leadEditor").hidden=true;toast("مشتری جدید در D1 ثبت شد.");await loadLeads();await loadOverview();}catch(err){toast(err.message,true);}};
  $("leadSearch").addEventListener("input",()=>loadLeads().catch(e=>toast(e.message,true)));
  $("orderSearch").addEventListener("input",()=>loadOrders().catch(e=>toast(e.message,true)));
  $("newOrderBtn").onclick=async()=>{try{await loadLeadOptions();openOrderEditor(null);}catch(e){toast(e.message,true);}};
  $("closeOrderEditor").onclick=$("cancelOrder").onclick=()=>{$("orderEditor").hidden=true;};
  $("orderForm").onsubmit=async e=>{e.preventDefault();const data=payload(e.currentTarget);try{const path=state.editingOrder?"orders/"+encodeURIComponent(state.editingOrder):"orders";await api(path,{method:state.editingOrder?"PATCH":"POST",body:JSON.stringify(data)});toast("اطلاعات سفارش در D1 ذخیره شد.");$("orderEditor").hidden=true;await loadOrders();await loadOverview();}catch(err){$("orderStatus").textContent=err.message;toast(err.message,true);}};
  $("newEmailBtn").onclick=async()=>{try{await loadLeadOptions();openEmailEditor(null);}catch(e){toast(e.message,true);}};
  $("connectGmailBtn").onclick=()=>{window.location.href="/api/admin/google/connect";};
  $("sendEmailBtn").onclick=async()=>{
    if(!state.editingEmail){toast("ابتدا پیش‌نویس را ذخیره کن.",true);return;}
    const f=$("emailForm"), data=payload(f);
    try{
      await api("emails/"+encodeURIComponent(state.editingEmail),{method:"PATCH",body:JSON.stringify(data)});
      if(!confirm("ایمیل برای "+$("emailRecipient").value+" از حساب Gmail متصل‌شده ارسال شود؟"))return;
      const btn=$("sendEmailBtn");btn.disabled=true;
      try{
        await api("emails/"+encodeURIComponent(state.editingEmail)+"/send",{method:"POST",body:JSON.stringify({confirm:true})});
        toast("ایمیل با موفقیت از Gmail ارسال شد.");
        $("emailEditor").hidden=true;await loadEmails();await loadOverview();
      }finally{btn.disabled=false;}
    }catch(err){toast(err.message,true);$("emailAiStatus").textContent=err.message;}
  };
  function renderEmailChat(){
    const box=$("emailChatMessages");if(!box)return;
    box.innerHTML="";
    if(!state.emailChat.length)return;
    state.emailChat.forEach(item=>{const bubble=document.createElement("div");bubble.className="chat-message "+(item.role==="user"?"user":"assistant");bubble.textContent=item.text;box.appendChild(bubble);});
    box.scrollTop=box.scrollHeight;
  }
  async function runEmailAssistant(userMessage=""){
    const leadId=$("emailLead").value;
    if(!leadId){toast("ابتدا مشتری را انتخاب کن.",true);return;}
    if(userMessage){state.emailChat.push({role:"user",text:userMessage});renderEmailChat();}
    const generateBtn=$("generateEmailBtn"),chatBtn=$("emailChatSend"),status=$("emailAiStatus");
    generateBtn.disabled=true;chatBtn.disabled=true;status.textContent="Gemini در حال بررسی پیام‌ها و اصلاح پیش‌نویس است…";
    try{
      const data={
        lead_id:leadId,
        email_id:state.editingEmail||undefined,
        current_subject:$("emailForm").elements.email_subject.value,
        current_body:$("emailForm").elements.email_body.value,
        conversation:state.emailChat
      };
      const d=await api("emails/generate",{method:"POST",body:JSON.stringify(data)},90000);
      state.editingEmail=d.email_id;
      $("emailForm").elements.email_subject.value=d.email_subject;
      $("emailForm").elements.email_body.value=d.email_body;
      $("emailRecipient").value=d.recipient_email||$("emailRecipient").value;
      await loadEmails();
      if(userMessage)state.emailChat.push({role:"assistant",text:"پیش‌نویس با درنظرگرفتن پیام شما به‌روزرسانی شد."});
      renderEmailChat();
      status.textContent="پیش‌نویس به‌روزرسانی شد؛ قبل از ذخیره یا ارسال، متن را بررسی کن.";
      toast("پیش‌نویس ایمیل به‌روزرسانی شد.");
    }catch(err){
      status.textContent=err.message;toast(err.message,true);
      if(userMessage){state.emailChat.push({role:"assistant",text:"اعمال این دستور انجام نشد: "+err.message});renderEmailChat();}
    }finally{generateBtn.disabled=false;chatBtn.disabled=false;}
  }
  $("generateEmailBtn").onclick=()=>runEmailAssistant();
  $("emailChatSend").onclick=()=>{
    const input=$("emailChatInput"),message=input.value.trim();
    if(!message)return;
    input.value="";
    runEmailAssistant(message);
  };
  $("emailChatInput").addEventListener("keydown",event=>{
    if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();$("emailChatSend").click();}
  });
  $("closeEmailEditor").onclick=$("cancelEmail").onclick=()=>{$("emailEditor").hidden=true;};
  $("emailLead").onchange=()=>{const l=state.leads.find(x=>x.lead_id===$("emailLead").value);$("emailRecipient").value=l?.contact_email||"";};
  $("emailForm").onsubmit=async e=>{e.preventDefault();const data=payload(e.currentTarget);try{if(state.editingEmail)await api("emails/"+encodeURIComponent(state.editingEmail),{method:"PATCH",body:JSON.stringify(data)});else await api("emails",{method:"POST",body:JSON.stringify(data)});toast("پیش‌نویس در D1 ذخیره شد.");$("emailEditor").hidden=true;await loadEmails();await loadOverview();}catch(err){toast(err.message,true);}};
  $("newActivityBtn").onclick=()=>openActivityEditor();
  $("cancelActivityEdit").onclick=()=>{$("activityForm").reset();state.editingActivity=null;$("activityFormPanel").hidden=true;$("activityForm").querySelector('[type="submit"]').textContent="ثبت در تاریخچه";};
  $("activityForm").onsubmit=async e=>{e.preventDefault();try{const path=state.editingActivity?"activity/"+encodeURIComponent(state.editingActivity):"activity";await api(path,{method:state.editingActivity?"PATCH":"POST",body:JSON.stringify(payload(e.currentTarget))});e.currentTarget.reset();state.editingActivity=null;$("activityFormPanel").hidden=true;$("activityForm").querySelector('[type="submit"]').textContent="ثبت در تاریخچه";toast("تاریخچه فعالیت به‌روزرسانی شد.");await loadActivity();await loadOverview();}catch(err){toast(err.message,true);}};
  $("loginForm").onsubmit=async e=>{e.preventDefault();$("authError").textContent="";try{const d=await api("login",{method:"POST",body:JSON.stringify(payload(e.currentTarget))});showApp(d.user);}catch(err){$("authError").textContent=err.message;}};
  $("setupForm").onsubmit=async e=>{e.preventDefault();$("authError").textContent="";try{await api("setup",{method:"POST",body:JSON.stringify(payload(e.currentTarget))});toast("حساب مدیر ساخته شد. حالا وارد شوید.");$("setupBox").hidden=true;$("loginForm").elements.username.value=e.currentTarget.elements.username.value;}catch(err){$("authError").textContent=err.message;}};
  $("logoutBtn").onclick=async()=>{try{await api("logout",{method:"POST"});}catch(err){toast("خروج از سرور تأیید نشد: "+err.message,true);}finally{window.location.reload();}};
  $("showSetup").onclick=()=>$("setupBox").hidden=!$("setupBox").hidden;

  async function init(){
    try{const d=await api("session");showApp(d.user);}
    catch(e){showAuth();if(e.message!=="HTTP 401") $("authError").textContent=e.message;}
    finally{window.finishPageLoader?.();}
  }
  init();
})();