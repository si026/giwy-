/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 卖车页交互：验证码倒计时与表单校验提示

(function si_initSell() {
  const si_toast = document.getElementById('si_toast');
  let si_timerId = null;

  function si_showToast(si_text) {
    si_toast.hidden = false;
    si_toast.textContent = si_text;
    clearTimeout(si_timerId);
    si_timerId = setTimeout(() => { si_toast.hidden = true; }, 2600);
  }

  const si_phone = document.getElementById('si_sell_phone');
  const si_code = document.getElementById('si_sell_code');
  const si_codeBtn = document.getElementById('si_code_btn');
  const si_brand = document.getElementById('si_sell_brand');
  const si_model = document.getElementById('si_sell_model');
  const si_mileage = document.getElementById('si_sell_mileage');

  si_codeBtn.addEventListener('click', () => {
    if (!/^1\d{10}$/.test(si_phone.value.trim())) {
      si_showToast('请输入正确的 11 位手机号');
      si_phone.focus();
      return;
    }
    let si_left = 60;
    si_codeBtn.disabled = true;
    si_codeBtn.textContent = si_left + 's 后重发';
    const si_timer = setInterval(() => {
      si_left -= 1;
      if (si_left <= 0) {
        clearInterval(si_timer);
        si_codeBtn.disabled = false;
        si_codeBtn.textContent = '获取验证码';
      } else {
        si_codeBtn.textContent = si_left + 's 后重发';
      }
    }, 1000);
    si_showToast('验证码已发送（课程演示，未真实下发）');
    console.log('[卖车] 验证码已触发，手机号：', si_phone.value.trim());
  });

  document.getElementById('si_sell_submit').addEventListener('click', () => {
    if (!si_brand.value) return si_showToast('请选择车辆品牌');
    if (!si_model.value.trim()) return si_showToast('请填写车型');
    if (!(Number(si_mileage.value) >= 0)) return si_showToast('请填写表显里程');
    if (!/^1\d{10}$/.test(si_phone.value.trim())) return si_showToast('请输入正确的 11 位手机号');
    if (!si_code.value.trim()) return si_showToast('请填写验证码');

    si_showToast('卖车信息已提交（课程演示，未接入后台）');
    console.log('[卖车] 提交信息：', {
      si_brand: si_brand.value,
      si_model: si_model.value.trim(),
      si_mileage: si_mileage.value,
      si_phone: si_phone.value.trim(),
    });
  });
})();
