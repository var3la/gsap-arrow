
        // Registrar los plugins
        gsap.registerPlugin(ScrollTrigger, ScrollSmoother, MotionPathPlugin);

        // Configurar canvas para el trazo
        const canvas = document.getElementById('trail-canvas');
        const ctx = canvas.getContext('2d');
        
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Array para guardar los puntos del trazo
        let trailPoints = [];

        // Crear el scroll suave
        let smoother = ScrollSmoother.create({
            wrapper: '#smooth-wrapper',
            content: '#smooth-content',
            smooth: 1.5,
            effects: true,
            smoothTouch: 0.1
        });

        // Timeline principal para la flecha haciendo eses
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: '#smooth-content',
                start: 'top top',
                end: 'bottom bottom',
                scrub: 1,
                onUpdate: (self) => {
                    // Dibujar el trazo mientras se hace scroll
                    drawTrail();
                }
            }
        });

        // Movimiento en S usando MotionPath
        tl.to('.arrow', {
            motionPath: {
                path: [
                    {x: 0, y: 0},
                    {x: -250, y: window.innerHeight * 0.15},
                    {x: -350, y: window.innerHeight * 0.25},
                    {x: 0, y: window.innerHeight * 0.4},
                    {x: 350, y: window.innerHeight * 0.55},
                    {x: 250, y: window.innerHeight * 0.65},
                    {x: 0, y: window.innerHeight * 0.75},
                    {x: -250, y: window.innerHeight * 0.85},
                    {x: 0, y: window.innerHeight * 0.95}
                ],
                curviness: 1.5,
                autoRotate: true // La flecha apunta en la dirección del movimiento
            },
            ease: 'none',
            duration: 1,
            onUpdate: function() {
                // Guardar la posición actual para el trazo
                const arrow = document.querySelector('.arrow');
                const rect = arrow.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                trailPoints.push({x: centerX, y: centerY});
                
                // Limitar el número de puntos para rendimiento
                if (trailPoints.length > 500) {
                    trailPoints.shift();
                }
            }
        });

        // Función para dibujar el trazo
        function drawTrail() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (trailPoints.length < 2) return;
            
            // Crear gradiente para el trazo
            const gradient = ctx.createLinearGradient(
                trailPoints[0].x, 
                trailPoints[0].y, 
                trailPoints[trailPoints.length - 1].x, 
                trailPoints[trailPoints.length - 1].y
            );
            gradient.addColorStop(0, 'rgba(0, 255, 242, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 0, 255, 0.8)');
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowBlur = 15;
            ctx.shadowColor = 'rgba(0, 255, 242, 0.5)';
            
            ctx.beginPath();
            ctx.moveTo(trailPoints[0].x, trailPoints[0].y);
            
            for (let i = 1; i < trailPoints.length; i++) {
                ctx.lineTo(trailPoints[i].x, trailPoints[i].y);
            }
            
            ctx.stroke();
        }

        // Animación de la barra de progreso
        // gsap.to('.progress-bar', {
        //     width: '100%',
        //     ease: 'none',
        //     scrollTrigger: {
        //         trigger: '#smooth-content',
        //         start: 'top top',
        //         end: 'bottom bottom',
        //         scrub: 0.3
        //     }
        // });

        // Animación de las secciones
        gsap.utils.toArray('.section').forEach((section, i) => {
            gsap.from(section, {
                opacity: 0,
                scale: 0.8,
                duration: 1,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'top 50%',
                    scrub: 1
                }
            });
        });

        // Ocultar hint
        gsap.to('.scroll-hint', {
            opacity: 0,
            scrollTrigger: {
                trigger: '#smooth-content',
                start: 'top top',
                end: 'top -10%',
                scrub: 1
            }
        });

        // Limpiar el trazo cuando se llega al inicio
        ScrollTrigger.create({
            trigger: '#smooth-content',
            start: 'top top',
            onLeaveBack: () => {
                trailPoints = [];
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        });