document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.innerHTML = navLinks.classList.contains('active') 
            ? '<i class="fa-solid fa-xmark"></i>' 
            : '<i class="fa-solid fa-bars"></i>';
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
    });

    // 2. Sticky Navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
        }
    });

    // 3. Package Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const packageCards = document.querySelectorAll('.package-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            packageCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = 'block';
                    // Re-trigger animation
                    card.classList.remove('visible');
                    setTimeout(() => card.classList.add('visible'), 50);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // 4. FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            // Close others
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.maxHeight = null;
                }
            });

            // Toggle current
            item.classList.toggle('active');
            const answer = item.querySelector('.faq-answer');
            if (item.classList.contains('active')) {
                answer.style.maxHeight = answer.scrollHeight + "px";
            } else {
                answer.style.maxHeight = null;
            }
        });
    });

    // 5. Scroll Animations (Intersection Observer)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Run once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-up').forEach(element => {
        observer.observe(element);
    });

    // 6. Form Submission (Netlify Forms AJAX)
    const inquiryForm = document.getElementById('inquiryForm');
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = inquiryForm.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = 'Sending...';
            btn.disabled = true;
            
            const formData = new FormData(inquiryForm);
            
            fetch("/", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams(formData).toString()
            })
            .then(() => {
                alert('Thank you for your inquiry! Our travel experts will contact you soon.');
                inquiryForm.reset();
            })
            .catch((error) => {
                alert('Oops! There was a problem submitting your form.');
                console.error(error);
            })
            .finally(() => {
                btn.textContent = originalText;
                btn.disabled = false;
            });
        });
    }

    // 7. Load Blog Posts from Decap CMS Generated JSON
    async function loadBlogPosts() {
        const blogGrid = document.getElementById('blog-grid');
        if (!blogGrid) return;

        try {
            // Fetching posts.json which will be generated during Netlify build
            const response = await fetch('posts.json');
            if (!response.ok) {
                throw new Error('No posts found');
            }
            
            const posts = await response.json();
            
            if (posts.length === 0) {
                blogGrid.innerHTML = '<p class="text-center" style="grid-column: 1/-1;">No travel guides available at the moment.</p>';
                return;
            }

            // Generate HTML for each post
            const postsHTML = posts.map(post => `
                <div class="blog-card fade-up">
                    <div class="blog-img">
                        <img src="${post.thumbnail || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=800'}" alt="${post.title}">
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span><i class="fa-solid fa-calendar"></i> ${new Date(post.date).toLocaleDateString()}</span>
                            <span><i class="fa-solid fa-user"></i> ${post.author || 'Phoenix Travels'}</span>
                        </div>
                        <h3>${post.title}</h3>
                        <p>${post.description || 'Discover the beauty of this amazing destination with our exclusive travel guide.'}</p>
                        <a href="#" class="read-more" onclick="alert('In a full SSG setup, this would link to /blog/${post.slug}')">Read Article <i class="fa-solid fa-arrow-right"></i></a>
                    </div>
                </div>
            `).join('');

            blogGrid.innerHTML = postsHTML;

            // Re-apply observer for dynamically added elements
            document.querySelectorAll('#blog-grid .fade-up').forEach(element => {
                observer.observe(element);
            });

        } catch (error) {
            console.log('Blog posts fetch error:', error);
            // Fallback content if running locally without build step or no posts
            blogGrid.innerHTML = `
                <div class="blog-card fade-up">
                    <div class="blog-img">
                        <img src="https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&q=80&w=800" alt="Taj Mahal">
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span><i class="fa-solid fa-calendar"></i> July 9, 2026</span>
                            <span><i class="fa-solid fa-user"></i> Admin</span>
                        </div>
                        <h3>The Golden Triangle Tour Guide</h3>
                        <p>Everything you need to know about exploring Delhi, Agra, and Jaipur in one incredible journey.</p>
                        <a href="#" class="read-more">Read Article <i class="fa-solid fa-arrow-right"></i></a>
                    </div>
                </div>
            `;
        }
    }

    loadBlogPosts();
});
