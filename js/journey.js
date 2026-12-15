/* 按曲目保存旅程位置。练习答案只在当前会话中保留。 */
window.makeJourney = function (ctx) {
  "use strict";
  var esc = ctx.esc, session = {}, stages = ["开幕前","初听","选句试读","挑战","谢幕"];
  function setup(song) {
    var key = song.showId + "/" + song.id;
    if (session[key]) return session[key];
    var candidates = [], lines = [];
    song.sections.forEach(function (s) {
      s.lines.forEach(function (l) {
        var i = lines.push(l) - 1;
        var text = l.text.replace(/^.*? — |^\[[^\]]+\]|^[A-Za-z ]+:/,"").trim();
        var tokens = text.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g) || [];
        var focus = tokens.filter(function (w) {return w.length>=4 && !/^(that|this|your|have|they|will|with|from|what|there|would|were|when|been|them|then|just|like|raoul|christine|hamilton)$/i.test(w);});
        if (!focus.length || tokens.length<4 || tokens.length>12 || /[()\[\]:]|^[^a-z]+$/.test(text)) return;
        var word = focus.sort(function(a,b){return b.length-a.length;})[0];
        var score = (l.phrases ? 4 : 0) + (l.grammar ? 3 : 0) + (l.words ? 2 : 0) + (/[.!?]$/.test(text)?2:0) - Math.abs(tokens.length-7)*.2;
        candidates.push({i:i,text:text,line:l,word:word,tokens:tokens,score:score});
      });
    });
    candidates.sort(function(a,b){return b.score-a.score;});
    var seen = new Set(), picks = candidates.filter(function(p) {
      if(seen.has(p.text.toLowerCase())) return false;
      seen.add(p.text.toLowerCase());return true;
    }).slice(0,3).sort(function(a,b){return a.i-b.i;});
    var focus = picks.find(function(p){return p.i===ctx.cue(song);}) || candidates.find(function(p){return p.i===ctx.cue(song);}) || picks[0];
    if (focus && picks.indexOf(focus)<0) picks[0]=focus;
    var instrumental = !focus;
    var orderPick = focus;
    if (focus) {
      var norm = function (p) {return p.tokens.join(" ").toLowerCase();};
      var focusNorm = norm(focus);
      orderPick = candidates.find(function (p) {return p.i!==focus.i && norm(p)!==focusNorm;}) || focus;
    }
    var words = instrumental ? ["before","the","second","act"] : orderPick.tokens;
    var pool = instrumental ? ["overture","encore","entr’acte"] : [focus.word];
    candidates.forEach(function(p){ if(pool.length<3 && !pool.some(function(w){return w.toLowerCase()===p.word.toLowerCase();})) pool.push(p.word); });
    var bank=ctx.shuffle(words.slice());
    if (bank.join(" ")===words.join(" ")) {
      for (var k=1;k<bank.length;k++) {
        var rotated=bank.slice(k).concat(bank.slice(0,k));
        if (rotated.join(" ")!==words.join(" ")) {bank=rotated;break;}
      }
    }
    return session[key]={key:key,picks:picks,focus:focus,orderPick:orderPick,words:words,bank:bank,options:ctx.shuffle(pool),answer:instrumental?"entr’acte":focus.word,order:[],choice:null,checked:false,totalLines:lines.length};
  }
  function button(label,act,val,css,attr) {
    return '<button class="'+(css||'ghost-btn')+'" data-action="journey-'+act+'" data-v="'+val+'" '+(attr||'')+'>'+esc(label)+'</button>';
  }
  function render(song,state) {
    var j=setup(song), pos=(state.journey||{})[j.key]||0, step=pos===5?4:pos;
    var guide=(song.showId==="poto"?window.POTO_GUIDES:window.HAM_GUIDES)||{};
    var html='<div class="journey"><p class="kicker">听前导读 · 第 '+(step+1)+' 步 / 共 5 步</p><h1 class="serif">'+esc(song.title)+'</h1><nav aria-label="学习步骤">'+stages.map(function(t,i){
      return button(t,"step",i,"j-step",i===step?'aria-current="step"':"");
    }).join("")+'</nav><section class="j-panel" aria-live="polite">';
    var play=function(p){return '<button class="ghost-btn" data-action="play-line" data-n="'+song.n+'" data-i="'+p.i+'">▶ 听这句</button>';};
    var studyBtn=button("进入正文精读 · 共 "+(j.totalLines||0)+" 行","study",0,"primary");
    var q1Correct=step===3&&j.choice!==null&&j.options[j.choice]===j.answer;
    var ordered=j.order.map(function(i){return j.bank[i];}).join(" ");
    var orderCorrect=step===3&&q1Correct&&j.checked&&ordered===j.words.join(" ");
    if(step===0) html+='<h2>先认识这一幕</h2><p>'+esc(guide[song.n]||song.tagline)+'</p><small>约 1 分钟。</small>';
    if(step===1) html+='<h2>先听一遍，暂时不看歌词</h2><p>留意最先听见的声音。听到结尾，情绪发生了什么变化？</p>'+button("▶ 从头听完整首","start",0,"ghost-btn j-secondary")+'<p><small>全曲 '+esc(ctx.duration(song.n))+' · 暂停和变速可用底部播放器。</small></p>';
    if(step===2) html+='<h2>'+(j.focus?'选句试读':'选句试读 · 听乐队怎样串起两幕')+'</h2>'+(j.focus?'<p>这里只挑几句试读。</p>':'')+j.picks.map(function(p){
      var l=p.line, item=(l.grammar||l.phrases||l.words||[])[0];
      return '<article><strong lang="en">'+esc(p.text)+'</strong><p>'+esc(l.zh)+'</p><p>'+esc(l.note)+'</p>'+(item&&item.d?'<p>'+esc(item.d)+'</p>':'')+play(p)+' '+button("展开原句","line",l.id)+'</article>';
    }).join("")+(!j.focus?'<p>Entr’acte 指两幕之间的间奏曲。试着辨认第一幕里听过的旋律，听听它换了哪些乐器。</p>':'')+button('读本曲背景','story',0);
    if(step===3) {
      if(!q1Correct) {
        html+='<h2>'+(j.focus?'听音填空':'幕间术语')+'</h2>'+(j.focus?play(j.focus)+'<p lang="en">'+esc(j.focus.text.replace(j.answer,"______"))+'</p>':'<p>两幕之间由乐队演奏的间奏曲叫什么？</p>')+
          '<div class="j-bank">'+j.options.map(function(w,i){return button(w,"choose",i,"j-choice",'aria-pressed="'+(j.choice===i)+'"');}).join("")+'</div>';
        if(j.choice!==null) html+='<p class="j-retry">再试一次。'+(j.focus?'留意空格位置的发音。':'想一想两幕之间的那段音乐。')+'</p>';
      } else {
        var checkPrimary=j.order.length===j.bank.length&&!orderCorrect;
        html+='<p class="j-confirm">'+(j.focus?'填空已答对':'答对了')+'</p><article class="j-order"><h2>'+(j.focus?'按演唱顺序还原歌词':'用英文拼出「第二幕开始前」')+'</h2><div class="j-listen"><p>依次点选单词，点已选的词可以撤回。</p>'+(j.focus&&j.orderPick?play(j.orderPick):'')+'</div><div class="j-bank j-picked">'+
          (j.order.map(function(i,k){return button(j.bank[i],"undo",k);}).join("")||"在下方选词")+'</div><div class="j-bank">'+j.bank.map(function(w,i){return button(w,"pick",i,"j-choice",j.order.includes(i)?"disabled":"");}).join("")+'</div>'+button("检查顺序","check",0,checkPrimary?"primary":"ghost-btn",j.order.length!==j.bank.length?"disabled":"")+
          (j.checked?'<p class="j-order-result">'+(orderCorrect?"顺序正确！":"顺序还差一点，试着重听或撤回单词。")+'</p>': '')+
          (orderCorrect&&j.orderPick?'<div class="j-reveal"><strong lang="en">'+esc(j.orderPick.text)+'</strong><p>'+esc(j.orderPick.line.zh)+'</p></div>':'')+
          '</article>';
      }
    }
    if(step===4) html+='<h2>'+(pos===5?'听前导读收尾':'再说一遍今天的表达')+'</h2>'+(pos===5?'<p>导读步骤已完成。</p>':'<p>先看中文，试着说出英文，再点开核对。</p>')+
      (j.focus?j.picks.map(function(p){return '<details><summary>'+esc(p.line.zh)+'</summary><strong lang="en">'+esc(p.text)+'</strong>'+play(p)+'</details>';}).join(""):'<details><summary>幕间曲</summary>entr’acte · 两幕之间的音乐</details>');
    var challengeDone=step===3&&q1Correct&&orderCorrect;
    var footerBtn;
    if(step===4) footerBtn=studyBtn;
    else if(step===3) footerBtn=challengeDone?button("下一步 · 谢幕","step",4,"primary"):button("跳过挑战 · 谢幕","step",4,"link-btn");
    else footerBtn=button("下一步 · "+stages[step+1],"step",step+1,"primary");
    var links=button("返回首页","home",0,"link-btn");
    if(step<4) links+=button("正文精读","study",0,"link-btn");
    if(step===4&&pos===5) links+=button("重走导读","step",0,"link-btn");
    html+='</section><footer><div class="j-footer-links">'+links+'</div>'+footerBtn+'</footer></div>';
    document.getElementById("view-journey").innerHTML=html;
  }
  function handle(song,state,action,value) {
    var j=setup(song), n=Number(value);
    if(action==="step"){
      state.journey=state.journey||{};state.journey[j.key]=n;ctx.save(state);
      if(n===0||n===1)delete session[j.key];
      ctx.pause();ctx.go("journey");return;
    }
    if(action==="start")return ctx.play(song.n);
    if(action==="line")return ctx.line(value);
    if(["home","review","study","story"].includes(action))return ctx.go(action);
    if(action==="choose"){j.choice=n;j.checked=false;}
    if(action==="pick"&&n>=0&&n<j.bank.length&&!j.order.includes(n)){j.order.push(n);j.checked=false;}
    if(action==="undo"&&n>=0&&n<j.order.length){j.order.splice(n,1);j.checked=false;}
    if(action==="check")j.checked=true;
    render(song,state);
  }
  return {render:render,handle:handle,setup:setup};
};
