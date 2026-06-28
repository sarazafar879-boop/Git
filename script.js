// ...existing code...

// Load and display saved cards
document.getElementById('loadCardsBtn').addEventListener('click', function() {
	fetch('http://localhost:3001/api/cards')
		.then(res => res.json())
		.then(cards => {
			const list = document.getElementById('savedCardsList');
			if (!cards.length) {
				list.innerHTML = '<p>No cards saved yet.</p>';
				return;
			}
			list.innerHTML = cards.map(card => {
				const render = templates[card.template || 'classic'] || templates.classic;
				return render(card);
			}).join('');
		})
		.catch(() => {
			document.getElementById('savedCardsList').innerHTML = '<p>Error loading cards.</p>';
		});
});
// ...existing code...

// Save card to backend (MySQL via Express API)
document.getElementById('saveBtn').addEventListener('click', function() {
	const data = getFormData();
	fetch('http://localhost:3001/api/save-card', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ ...data, template: selectedTemplate })
	})
		.then(res => res.json())
		.then(result => {
			if (result.success) {
				alert('Card saved successfully!');
			} else {
				alert('Failed to save card.');
			}
		})
		.catch(() => alert('Error connecting to server.'));
});

// Card template HTML generators
const templates = {
	classic: (data) => `
		<div class="wedding-card classic">
			<div class="card-title">Wedding Invitation</div>
			<div style="margin: 10px 0;">${data.brideName} & <span style="font-family:serif;">${data.groomName}</span></div>
			<div>Date: <b>${data.weddingDate}</b></div>
			<div>Venue: <b>${data.venue}</b></div>
			<div style="margin-top: 18px; font-style: italic;">${data.message}</div>
		</div>
	`,
	floral: (data) => `
		<div class="wedding-card floral">
			<div class="card-title">You Are Invited!</div>
			<div style="margin: 10px 0;">${data.brideName} <span style="color:#a5c9a1;">&</span> ${data.groomName}</div>
			<div>Date: <b>${data.weddingDate}</b></div>
			<div>Venue: <b>${data.venue}</b></div>
			<div style="margin-top: 18px; color:#6d9a7c; font-style: italic;">${data.message}</div>
		</div>
	`,
	modern: (data) => `
		<div class="wedding-card modern">
			<div class="card-title">${data.brideName} & ${data.groomName}</div>
			<div style="margin: 10px 0;">Invite you to their wedding</div>
			<div>Date: <b>${data.weddingDate}</b></div>
			<div>Venue: <b>${data.venue}</b></div>
			<div style="margin-top: 18px; color:#333; font-style: italic;">${data.message}</div>
		</div>
	`
};

let selectedTemplate = 'classic';

function getFormData() {
	return {
		brideName: document.getElementById('brideName').value || 'Bride',
		groomName: document.getElementById('groomName').value || 'Groom',
		weddingDate: document.getElementById('weddingDate').value || '2025-12-31',
		venue: document.getElementById('venue').value || 'Venue',
		message: document.getElementById('message').value || 'You are invited!'
	};
}

function renderCard() {
	const data = getFormData();
	const html = templates[selectedTemplate](data);
	const preview = document.getElementById('cardPreview');
	preview.innerHTML = html;
	const card = preview.querySelector('.wedding-card');
	if (card) card.classList.add('fade-in');
}

// Event listeners for form inputs
document.getElementById('weddingForm').addEventListener('input', renderCard);

// Template selection
document.querySelectorAll('.template-btn').forEach(btn => {
	btn.addEventListener('click', function() {
		document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('selected'));
		this.classList.add('selected');
		selectedTemplate = this.getAttribute('data-template');
		renderCard();
	});
});

// Initial render
window.onload = function() {
	document.querySelector('.template-btn[data-template="classic"]').classList.add('selected');
	renderCard();
};

// Download card as image (using html2canvas)
document.getElementById('downloadBtn').addEventListener('click', function() {
	const card = document.querySelector('.wedding-card');
	if (!card) return;
	// Use html2canvas to export card as image
	if (window.html2canvas) {
		window.html2canvas(card).then(canvas => {
			const link = document.createElement('a');
			link.download = 'wedding-card.png';
			link.href = canvas.toDataURL();
			link.click();
		});
	} else {
		alert('To download, please add html2canvas library.');
	}
});
