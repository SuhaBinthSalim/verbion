let time = 120;
const timerEl = document.getElementById('timer');
const resendBtn = document.getElementById('resendBtn');

const interval = setInterval(() => {
  time--;
  timerEl.innerText = `Resend OTP in ${time}s`;

  if (time <= 0) {
    clearInterval(interval);
    resendBtn.disabled = false;
    timerEl.innerText = 'You can resend OTP now';
  }
}, 1000);
