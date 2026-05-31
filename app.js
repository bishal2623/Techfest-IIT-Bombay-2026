/**
 * TECHFEST 2026 — DYNAMIC CLIENT ENGINE
 * Fully complete, zero-dependency, ultra-fluid interactive controller.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. CUSTOM CURSOR WITH DAMPED INERTIA
  // ==========================================
  const cursor = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursor-ring');

  let mouseX = 0;
  let mouseY = 0;
  let ringX = 0;
  let ringY = 0;
  let isHovering = false;

  // Only activate custom cursor on non-touch devices
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouchDevice) {
    cursor.style.display = 'block';
    cursorRing.style.display = 'block';
    document.body.classList.add('cursor-active');

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
    });

    // Damped animation for the outer ring
    const animateCursor = () => {
      const damping = 0.12; // Lower = smoother/slower ring lag
      ringX += (mouseX - ringX) * damping;
      ringY += (mouseY - ringY) * damping;
      
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      
      requestAnimationFrame(animateCursor);
    };
    requestAnimationFrame(animateCursor);

    // Dynamic hover scaling over interactive nodes
    const hoverElements = document.querySelectorAll(
      'a, button, .event-card, .speaker-card, .terminal-header, input, select, .reg-p-dot'
    );
    
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovered');
        cursorRing.classList.add('hovered');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovered');
        cursorRing.classList.remove('hovered');
      });
    });
  } else {
    // Clean fallback for touch devices
    document.body.classList.remove('cursor-active');
  }


  // ==========================================
  // 2. STICKY NAVBAR CONTROLLER
  // ==========================================
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navMenu = document.getElementById('nav-menu');

  mobileMenuBtn.addEventListener('click', () => {
    navbar.classList.toggle('mobile-active');
    mobileMenuBtn.innerHTML = navbar.classList.contains('mobile-active') ? '&#10005;' : '&#9776;';
  });

  // Close mobile menu on click of nav items
  document.querySelectorAll('.nav-link-item').forEach(item => {
    item.addEventListener('click', () => {
      navbar.classList.remove('mobile-active');
      mobileMenuBtn.innerHTML = '&#9776;';
    });
  });


  // ==========================================
  // 3. TARGET COUNTDOWN CLOCK
  // ==========================================
  // Target: December 18, 2026, 10:00:00 (Initialization Day)
  const targetDate = new Date('December 18, 2026 10:00:00').getTime();

  const updateCountdown = () => {
    const now = new Date().getTime();
    const difference = targetDate - now;

    if (difference <= 0) {
      document.getElementById('cd-days').textContent = '00';
      document.getElementById('cd-hours').textContent = '00';
      document.getElementById('cd-mins').textContent = '00';
      document.getElementById('cd-secs').textContent = '00';
      clearInterval(countdownInterval);
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(minutes).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(seconds).padStart(2, '0');
  };

  const countdownInterval = setInterval(updateCountdown, 1000);
  updateCountdown(); // Initial trigger


  // ==========================================
  // 4. METRIC SCROLL-DRIVEN COUNT-UP
  // ==========================================
  const statsSection = document.getElementById('stats-section');
  const countStats = document.querySelectorAll('.stat-num[data-target]');
  let animated = false;

  const startStatsCounting = () => {
    countStats.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const isLargeNumber = target >= 1000;
      let count = 0;
      const speed = isLargeNumber ? Math.ceil(target / 80) : Math.ceil(target / 40);

      const updateCount = () => {
        count += speed;
        if (count >= target) {
          stat.textContent = isLargeNumber ? `${Math.floor(target/1000)}K+` : `${target}+`;
        } else {
          stat.textContent = isLargeNumber ? `${Math.floor(count/1000)}K+` : `${count}+`;
          setTimeout(updateCount, 15);
        }
      };
      updateCount();
    });
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        startStatsCounting();
        animated = true;
      }
    });
  }, { threshold: 0.2 });

  if (statsSection) {
    statsObserver.observe(statsSection);
  }


  // ==========================================
  // 5. TIMELINE VISIBILITY SCROLL OBSERVER
  // ==========================================
  const tlItems = document.querySelectorAll('.tl-item');
  const tlObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  tlItems.forEach(item => tlObserver.observe(item));


  // ==========================================
  // 6. EVENT MODALS LAYER & DATA DICTIONARY
  // ==========================================
  const eventDetails = {
    'robowars': {
      title: 'Robowars',
      tag: '// Combat Competition',
      desc: 'Asia\'s premier robot combat arena. Engineers from across the globe pit massive, custom-built heavy-metal combat machines against each other in an bulletproof steel arena. Expect pneumatic spikes, vertical spinners, and high-speed mechanical destruction.',
      prize: '₹5,00,000',
      dates: 'Dec 19 - 20, 2026',
      platform: 'Physical Gladiator Arena (IITB Gymkhana)'
    },
    'neural-wars': {
      title: 'Neural Wars',
      tag: '// Machine Learning Simulation',
      desc: 'An elite real-time AI challenge. Competitors construct reinforcement learning models and adversarial neural patterns. These models are deployed inside a simulated strategic grid, fighting for resource allocation and defense grid infiltration in fully automated rounds.',
      prize: '₹3,00,000',
      dates: 'Dec 18 - 19, 2026',
      platform: 'Digital Compute Cluster (IITB CC)'
    },
    'grand-prix': {
      title: 'Techfest Grand Prix',
      tag: '// Elite Flagship Challenge',
      desc: 'The gold-standard challenge. Teams compete in a series of micro-problems spanning hardware design, cryptography blocks, flight routing, and resource management. Designed to test the multi-disciplinary depth of the continent\'s sharpest engineering groups.',
      prize: '₹10,00,000',
      dates: 'Dec 18 - 20, 2026',
      platform: 'Multi-disciplinary Grid'
    },
    'quant-quest': {
      title: 'Quant Quest',
      tag: '// Quantitative Finance',
      desc: 'Build and optimize algorithmic trading engines. Competitors are given high-frequency market streams in a simulated sandbox. Your code must detect arbitrage vectors, execute lightning hedge schemes, and out-compete enemy portfolios under dynamic slippage.',
      prize: '₹2,00,000',
      dates: 'Nov 15 - Dec 18, 2026',
      platform: 'Simulated High-Speed Exchange'
    },
    'brainhack': {
      title: 'BrainHack 48',
      tag: '// Neural Interface Hackathon',
      desc: 'A brutal 48-hour sprint. Teams are equipped with non-invasive BCI (Brain-Computer Interface) hardware. The challenge: develop a functional direct neural control schema, mapping motor intent signals to robotic limbs, visual interfaces, or game clients.',
      prize: '₹4,00,000',
      dates: 'Dec 18 - 20, 2026',
      platform: 'Physical BCI Lab Cohort'
    },
    'zero-gravity': {
      title: 'Zero Gravity',
      tag: '// Aerospace Engineering',
      desc: 'Design, optimize, and simulate satellite propulsion matrices and deep-space orbital insertion corridors. Tested on a high-fidelity physics simulator. Finalists present orbital optimization calculations to ISRO space systems reviewers.',
      prize: '₹2,50,000',
      dates: 'Dec 19, 2026',
      platform: 'Aerospace Flight Simulator Node'
    }
  };

  const eventModalOverlay = document.getElementById('event-modal-overlay');
  const modalEventTag = document.getElementById('modal-event-tag');
  const modalEventTitle = document.getElementById('modal-event-title');
  const modalEventDesc = document.getElementById('modal-event-desc');
  const modalEventPlatform = document.getElementById('modal-event-platform');
  const modalEventPrize = document.getElementById('modal-event-prize');
  const modalEventDates = document.getElementById('modal-event-dates');
  const eventModalClose = document.getElementById('event-modal-close');
  const modalRegisterCta = document.getElementById('modal-register-cta');

  let activeEventKey = '';

  // Attach card click triggers
  document.querySelectorAll('.event-card').forEach(card => {
    card.addEventListener('click', () => {
      const eventKey = card.getAttribute('data-event');
      const data = eventDetails[eventKey];
      if (data) {
        activeEventKey = eventKey;
        modalEventTag.textContent = data.tag;
        modalEventTitle.textContent = data.title;
        modalEventDesc.textContent = data.desc;
        modalEventPlatform.textContent = data.platform;
        modalEventPrize.textContent = data.prize;
        modalEventDates.textContent = data.dates;

        eventModalOverlay.classList.add('active');
      }
    });
  });

  // Close Event Modal
  const closeEventModal = () => {
    eventModalOverlay.classList.remove('active');
  };
  eventModalClose.addEventListener('click', closeEventModal);
  eventModalOverlay.addEventListener('click', (e) => {
    if (e.target === eventModalOverlay) closeEventModal();
  });


  // ==========================================
  // 7. REGISTRATION SYSTEM & MULTI-STEP WIZARD
  // ==========================================
  const regModalOverlay = document.getElementById('reg-modal-overlay');
  const regModalClose = document.getElementById('reg-modal-close');
  const regPrevBtn = document.getElementById('reg-prev-btn');
  const regNextBtn = document.getElementById('reg-next-btn');
  const regProgressBar = document.getElementById('reg-progress-bar');
  const regPDots = document.querySelectorAll('.reg-p-dot');
  const regSteps = document.querySelectorAll('.reg-step');
  
  let currentStep = 1;
  let userEmail = '';
  let userInstitution = '';

  // Open Registration Modal
  const openRegModal = (preselectedTrack = '') => {
    closeEventModal();
    currentStep = 1;
    updateStepView();
    
    // Autofill quick input fields if available
    const quickEmail = document.getElementById('quick-email-input').value;
    const quickInst = document.getElementById('quick-inst-input').value;
    if (quickEmail) document.getElementById('reg-email').value = quickEmail;
    if (quickInst) document.getElementById('reg-institution').value = quickInst;

    if (preselectedTrack) {
      document.getElementById('reg-track').value = preselectedTrack;
    }

    regModalOverlay.classList.add('active');
  };

  // Close Registration Modal
  const closeRegModal = () => {
    regModalOverlay.classList.remove('active');
  };
  regModalClose.addEventListener('click', closeRegModal);
  regModalOverlay.addEventListener('click', (e) => {
    if (e.target === regModalOverlay) closeRegModal();
  });

  // Wiring CTA triggers to registration portal
  document.getElementById('nav-register-cta').addEventListener('click', () => openRegModal());
  document.getElementById('hero-register-btn').addEventListener('click', () => openRegModal());
  document.getElementById('quick-transmit-btn').addEventListener('click', () => {
    const quickEmail = document.getElementById('quick-email-input').value;
    if (quickEmail && quickEmail.includes('@')) {
      openRegModal();
    } else {
      alert('Please enter a valid email address.');
    }
  });

  // Link Event details modal button directly to pre-filled registration track
  modalRegisterCta.addEventListener('click', () => {
    if (activeEventKey) openRegModal(activeEventKey);
  });

  // Step renderer
  const updateStepView = () => {
    regSteps.forEach(step => {
      step.classList.toggle('active', parseInt(step.getAttribute('data-step')) === currentStep);
    });

    regPDots.forEach(dot => {
      const stepVal = parseInt(dot.getAttribute('data-step'));
      dot.classList.toggle('active', stepVal === currentStep);
      dot.classList.toggle('completed', stepVal < currentStep);
    });

    // Update progress bar percentage
    const progressWidth = ((currentStep - 1) / (regSteps.length - 1)) * 100;
    regProgressBar.style.width = `${progressWidth}%`;

    // Manage Buttons state
    regPrevBtn.style.display = currentStep > 1 && currentStep < 3 ? 'block' : 'none';

    if (currentStep === 1) {
      regNextBtn.textContent = 'Continue';
      regNextBtn.style.display = 'block';
    } else if (currentStep === 2) {
      regNextBtn.textContent = 'Initiate Synchronization';
      regNextBtn.style.display = 'block';
    } else if (currentStep === 3) {
      regNextBtn.style.display = 'none';
      executeNeuralSync();
    }
  };

  // Input Validator
  const validateInputs = () => {
    if (currentStep === 1) {
      const email = document.getElementById('reg-email').value;
      const name = document.getElementById('reg-name').value;
      if (!email || !email.includes('@')) {
        alert('Please enter a valid neural transceiver email address.');
        return false;
      }
      if (!name || name.trim().length < 3) {
        alert('Please establish your full name handle.');
        return false;
      }
      userEmail = email;
      return true;
    }

    if (currentStep === 2) {
      const inst = document.getElementById('reg-institution').value;
      if (!inst || inst.trim().length < 2) {
        alert('Please specify your Institution / Grid ID.');
        return false;
      }
      userInstitution = inst;
      return true;
    }
    return true;
  };

  // Navigations buttons
  regNextBtn.addEventListener('click', () => {
    if (validateInputs()) {
      currentStep++;
      updateStepView();
    }
  });

  regPrevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateStepView();
    }
  });

  // Simulated Neural link sync logger
  const executeNeuralSync = () => {
    const statusMsg = document.getElementById('reg-status-msg');
    const header = document.getElementById('reg-success-header');
    header.textContent = 'ESTABLISHING NEURAL LINK...';
    statusMsg.innerHTML = '';

    const lines = [
      'Initializing Secure Quantum Transceiver...',
      'Mapping neural signature coordinates...',
      `Attaching grid affiliation: [${userInstitution.toUpperCase()}]`,
      `Syncing transceiver channel: [${userEmail.toLowerCase()}]`,
      'Verifying digital firewall compliance...',
      'SYNCHRONIZATION COMPLETED. Link Node registered successfully!'
    ];

    let lineIndex = 0;
    const printLine = () => {
      if (lineIndex < lines.length) {
        const row = document.createElement('div');
        row.style.fontFamily = 'Share Tech Mono, monospace';
        row.style.fontSize = '0.8rem';
        row.style.marginBottom = '0.4rem';
        
        if (lineIndex === lines.length - 1) {
          row.style.color = '#00ff66';
          row.style.fontWeight = 'bold';
          row.textContent = `>>> ${lines[lineIndex]}`;
        } else {
          row.style.color = '#5a8a9a';
          row.textContent = `> ${lines[lineIndex]}`;
        }

        statusMsg.appendChild(row);
        lineIndex++;
        setTimeout(printLine, 800); // 800ms delays for hyper-realistic feel
      } else {
        header.textContent = 'LINK SYNCHRONIZED';
        // Add close button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'reg-btn next';
        closeBtn.style.marginTop = '1.5rem';
        closeBtn.style.width = '100%';
        closeBtn.textContent = 'Complete Sequence';
        closeBtn.addEventListener('click', () => {
          closeRegModal();
          // Reset quick fields
          document.getElementById('quick-email-input').value = '';
          document.getElementById('quick-inst-input').value = '';
          // Print logs to the drawer terminal!
          addTerminalOutput(`System: Transceiver node registered for ${userEmail}. Sync verified.`);
        });
        statusMsg.appendChild(closeBtn);
      }
    };

    setTimeout(printLine, 300);
  };


  // ==========================================
  // 8. INTERACTIVE RETRO COMMAND TERMINAL
  // ==========================================
  const terminalDrawer = document.getElementById('terminal-drawer');
  const terminalHeader = document.getElementById('terminal-header');
  const terminalToggleBtn = document.getElementById('terminal-toggle-btn');
  const terminalInput = document.getElementById('terminal-input');
  const terminalHistory = document.getElementById('terminal-history');

  // Toggle Minimize Drawer
  const toggleTerminal = () => {
    terminalDrawer.classList.toggle('minimized');
    terminalToggleBtn.textContent = terminalDrawer.classList.contains('minimized') ? '▲' : '▼';
  };
  terminalHeader.addEventListener('click', toggleTerminal);

  // Print outputs
  const addTerminalOutput = (text, isCommand = false) => {
    const row = document.createElement('div');
    row.className = `terminal-row ${isCommand ? 'command' : 'output'}`;
    row.textContent = isCommand ? `TF26> ${text}` : text;
    terminalHistory.appendChild(row);
    // Scroll to bottom
    terminalDrawer.querySelector('.terminal-body').scrollTop = terminalHistory.scrollHeight;
  };

  // Commands Parser
  const parseCommand = (input) => {
    const cleanCmd = input.trim().toLowerCase();
    
    if (cleanCmd === '') return;

    addTerminalOutput(input, true);

    switch(cleanCmd) {
      case 'help':
        addTerminalOutput(
          `Available command protocols:
  help     - Show list of active commands.
  system   - Fetch current server operational nodes.
  events   - Query event matrix categories.
  register - Open neural synchronization panel.
  status   - Get real-time participant metrics.
  hack     - Check firewall defense codes.
  clear    - Flush console outputs.`
        );
        break;
      case 'system':
        addTerminalOutput(
          `SYSTEM METRICS // BISHAL-TRANSCEIVER-26
  Core Kernel   : TF-IITB-Cyborg-OS v3.0.0
  Protocol State: All layers synchronized
  Active Nodes  : Powai Cluster #01 - Active
  Bandwidth     : 100G Quantum-Channel Linked`
        );
        break;
      case 'events':
        addTerminalOutput(
          `EVENT INDEX (TF26-MATRIX)
  > ROBOWARS    [Arena Combat]
  > NEURAL WARS [Reinforcement AI]
  > GRAND PRIX  [Multi-disciplinary]
  > QUANT QUEST [Algorithmic Trade]
  > BRAINHACK   [BCI Hackathon]
  > ZERO GRAV   [Aerospace]`
        );
        break;
      case 'register':
        addTerminalOutput('Opening Registration sequence...');
        setTimeout(() => openRegModal(), 500);
        break;
      case 'status':
        addTerminalOutput(
          `REGISTRATIONS ENROLLED: 24,891
  Early Bird Slots      : EXHAUSTED
  Countries Connected   : 180+
  Computing Load        : 14% Peak Capacity`
        );
        break;
      case 'hack':
        addTerminalOutput('Testing security framework...');
        setTimeout(() => {
          addTerminalOutput('Access Denied. Firewalls active...');
          setTimeout(() => {
            addTerminalOutput('Just kidding! Core credentials verified. Welcome Admin.');
          }, 600);
        }, 800);
        break;
      case 'clear':
        terminalHistory.innerHTML = '';
        addTerminalOutput('Console buffer flushed.');
        break;
      default:
        addTerminalOutput(`Error: Command protocol "${cleanCmd}" not found. Type "help" for a list.`);
    }
  };

  // Bind command key listeners
  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = terminalInput.value;
      parseCommand(val);
      terminalInput.value = '';
    }
  });

});
