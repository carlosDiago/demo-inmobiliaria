document.addEventListener('DOMContentLoaded', () => {

    // 1. Scroll Animations (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        });
    }, revealOptions);

    revealElements.forEach(el => revealOnScroll.observe(el));

    // 2. Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            const isFlex = window.getComputedStyle(navLinks).display === 'flex';
            if (isFlex && navLinks.style.display !== 'none' && window.innerWidth <= 768) {
                navLinks.style.display = 'none';
            } else {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.backgroundColor = 'var(--brand-navy)';
                navLinks.style.padding = '20px';
                navLinks.style.boxShadow = '0 10px 15px rgba(0,0,0,0.1)';
            }
        });
    }

    // 3. Navbar solid background on scroll
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
            nav.style.padding = '15px 0';
        } else {
            nav.style.boxShadow = 'none';
            nav.style.padding = '20px 0';
        }
    });

    // 4. Portfolio Tabs Filtering
    const tabBtns = document.querySelectorAll('.tab-btn');
    const propertyCards = document.querySelectorAll('.property-card');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            propertyCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                    card.style.display = 'block';
                    // Re-trigger animation
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.style.opacity = '1';
                    }, 50);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // 5. Booking Modal Logic
    const bookingModal = document.getElementById('bookingModal');
    const openModalBtn = document.querySelector('.open-modal-btn');
    const closeModalBtn = document.querySelector('.close-modal');
    const bookingForm = document.getElementById('bookingForm');
    const successMessage = document.getElementById('successMessage');
    const closeSuccessBtn = document.querySelector('.close-success-btn');

    // Open/Close Modal
    if (openModalBtn && bookingModal && closeModalBtn) {
        openModalBtn.addEventListener('click', () => {
            bookingModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        });

        const closeModalFunc = () => {
            bookingModal.classList.remove('show');
            document.body.style.overflow = '';
            setTimeout(() => resetForm(), 300); // Reset after fade out
        };

        closeModalBtn.addEventListener('click', closeModalFunc);
        closeSuccessBtn.addEventListener('click', closeModalFunc);

        window.addEventListener('click', (e) => {
            if (e.target === bookingModal) closeModalFunc();
        });
    }

    // Dynamic Service Selection
    const serviceOptions = document.querySelectorAll('.service-option');
    const selectedServiceInput = document.getElementById('selectedService');
    const professionalGroup = document.getElementById('professionalGroup');
    const professionalSelect = document.getElementById('professional');

    const professionalsData = {
        inmobiliaria: [
            { id: 'marta', name: 'Marta Sánchez - Agente Comercial' },
            { id: 'visita', name: 'Solicitar Visita a Inmueble' }
        ],
        legal: [
            { id: 'carlos', name: 'Carlos - Abogado Titular' },
            { id: 'consulta', name: 'Consulta Jurídica General' }
        ],
        gestoria: [
            { id: 'fiscal', name: 'Asesor Fiscal / Contable' },
            { id: 'laboral', name: 'Asesor Laboral' }
        ]
    };

    serviceOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Reset visual selection
            serviceOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');

            // Set hidden value
            const serviceType = option.getAttribute('data-service');
            selectedServiceInput.value = serviceType;

            // Populate professionals dropdown
            professionalSelect.innerHTML = '<option value="" disabled selected>-- Elige una opción --</option>';
            if (professionalsData[serviceType]) {
                professionalsData[serviceType].forEach(prof => {
                    const opt = document.createElement('option');
                    opt.value = prof.id;
                    opt.textContent = prof.name;
                    professionalSelect.appendChild(opt);
                });
            }

            // Show professional selection group
            professionalGroup.style.display = 'block';

            // Reset time slots since service changed
            resetTimeSlots();
        });
    });

    // Date & Time Slots Logic
    const dateInput = document.getElementById('date');
    const timeSlotsGroup = document.getElementById('timeSlotsGroup');
    const timeSlotsContainer = document.getElementById('timeSlots');
    const selectedTimeInput = document.getElementById('selectedTime');

    // Set min date to today
    const dtToday = new Date();
    let month = dtToday.getMonth() + 1;
    let day = dtToday.getDate();
    const year = dtToday.getFullYear();
    if (month < 10) month = '0' + month.toString();
    if (day < 10) day = '0' + day.toString();
    const minDate = year + '-' + month + '-' + day;
    dateInput.setAttribute('min', minDate);

    function resetTimeSlots() {
        timeSlotsGroup.style.display = 'none';
        selectedTimeInput.value = '';
        timeSlotsContainer.innerHTML = '';
    }

    // Watch for date or professional changes to generate slots
    function generateTimeSlots() {
        const dateVal = dateInput.value;
        const profVal = professionalSelect.value;

        if (dateVal && profVal) {
            timeSlotsGroup.style.display = 'block';
            timeSlotsContainer.innerHTML = '';
            selectedTimeInput.value = '';

            // Generate fake slots based on day and selected professional
            const baseHours = ['09:00', '10:00', '11:30', '13:00', '16:00', '17:30', '18:30'];

            baseHours.forEach((time, index) => {
                const slot = document.createElement('div');
                slot.classList.add('time-slot');
                slot.textContent = time;

                // Make some slots disabled randomly based on string length to simulate unavailability
                if ((dateVal.charCodeAt(dateVal.length - 1) + profVal.length + index) % 4 === 0) {
                    slot.classList.add('disabled');
                } else {
                    slot.addEventListener('click', () => {
                        // Remove selection from all active slots
                        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                        slot.classList.add('selected');
                        selectedTimeInput.value = time;
                    });
                }
                timeSlotsContainer.appendChild(slot);
            });
        } else {
            resetTimeSlots();
        }
    }

    dateInput.addEventListener('change', generateTimeSlots);
    professionalSelect.addEventListener('change', generateTimeSlots);

    // Form Submission
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!selectedServiceInput.value) {
            alert('Por favor, seleccione el tipo de servicio que necesita.');
            return;
        }

        if (!selectedTimeInput.value) {
            alert('Por favor, elija una hora disponible.');
            return;
        }

        const submitBtn = bookingForm.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';
        submitBtn.disabled = true;

        setTimeout(() => {
            // Fake API Request
            bookingForm.style.display = 'none';
            successMessage.style.display = 'block';
        }, 1500);
    });

    function resetForm() {
        bookingForm.reset();
        bookingForm.style.display = 'block';
        successMessage.style.display = 'none';
        const submitBtn = bookingForm.querySelector('.submit-btn');
        submitBtn.innerHTML = 'Confirmar Reserva';
        submitBtn.disabled = false;

        // Reset visuals
        serviceOptions.forEach(opt => opt.classList.remove('selected'));
        selectedServiceInput.value = '';
        professionalGroup.style.display = 'none';
        resetTimeSlots();
    }

});
