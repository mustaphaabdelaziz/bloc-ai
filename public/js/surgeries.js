// public/js/surgeries.js
class SurgeriesManager {
    constructor() {
        this.currentPage = 1;
        this.filters = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadSurgeries();
        this.loadFormData();
    }

    bindEvents() {
        // Filter form events
        $('#filterForm').on('change', 'select, input', () => {
            this.applyFilters();
        });

        // Add surgery form events
        $('#addSurgeryForm').on('submit', (e) => {
            e.preventDefault();
            this.createSurgery();
        });

        // Surgeon selection event to filter prestations
        $('#surgeon').on('change', (e) => {
            this.loadPrestations($(e.target).find(':selected').data('specialty'));
        });

        // Medical staff management
        $('#addMedicalStaff').on('click', () => {
            this.addMedicalStaffRow();
        });

        $(document).on('click', '.remove-staff', (e) => {
            $(e.target).closest('.medical-staff-row').remove();
        });

        // Surgery actions
        $(document).on('click', '.complete-surgery', (e) => {
            this.completeSurgery($(e.target).data('id'));
        });

        $(document).on('click', '.view-surgery', (e) => {
            this.viewSurgery($(e.target).data('id'));
        });
    }

    async loadSurgeries() {
        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                ...this.filters
            });

            const response = await fetch(`/api/surgeries?${params}`);
            const data = await response.json();

            this.renderSurgeries(data.surgeries);
            this.renderPagination(data.totalPages, data.currentPage);
        } catch (error) {
            this.showAlert('Error loading surgeries', 'danger');
        }
    }

    renderSurgeries(surgeries) {
        const tbody = $('#surgeriesTableBody');
        tbody.empty();

        surgeries.forEach(surgery => {
            const row = `
                <tr>
                    <td>${surgery.code}</td>
                    <td>${surgery.patient.firstName} ${surgery.patient.lastName}</td>
                    <td>${surgery.surgeon.firstName} ${surgery.surgeon.lastName}</td>
                    <td>${surgery.prestation.designation}</td>
                    <td>${new Date(surgery.beginDateTime).toLocaleString()}</td>
                    <td><span class="status-badge ${surgery.status}">${surgery.status}</span></td>
                    <td>${surgery.actualDuration || 'N/A'} min</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary view-surgery" data-id="${surgery._id}">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${surgery.status !== 'completed' ? `
                            <button class="btn btn-sm btn-outline-success complete-surgery" data-id="${surgery._id}">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    renderPagination(totalPages, currentPage) {
        const pagination = $('#pagination');
        pagination.empty();

        for (let i = 1; i <= totalPages; i++) {
            const li = `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
            pagination.append(li);
        }

        pagination.on('click', '.page-link', (e) => {
            e.preventDefault();
            this.currentPage = parseInt($(e.target).data('page'));
            this.loadSurgeries();
        });
    }

    applyFilters() {
        this.filters = {
            surgeon: $('#surgeonFilter').val(),
            status: $('#statusFilter').val(),
            dateFrom: $('#dateFrom').val(),
            dateTo: $('#dateTo').val()
        };

        // Remove empty filters
        Object.keys(this.filters).forEach(key => {
            if (!this.filters[key]) delete this.filters[key];
        });

        this.currentPage = 1;
        this.loadSurgeries();
    }

    async createSurgery() {
        try {
            const formData = new FormData($('#addSurgeryForm')[0]);
            const surgeryData = Object.fromEntries(formData.entries());

            // Process medical staff array
            const medicalStaff = [];
            $('[name^="medicalStaff"]').each(function() {
                const name = $(this).attr('name');
                const matches = name.match(/medicalStaff\[(\d+)\]\[(\w+)\]/);
                if (matches) {
                    const index = parseInt(matches[1]);
                    const field = matches[2];
                    if (!medicalStaff[index]) medicalStaff[index] = {};
                    medicalStaff[index][field] = $(this).val();
                }
            });

            surgeryData.medicalStaff = medicalStaff.filter(staff => 
                staff.staff && staff.function
            );

            const response = await fetch('/api/surgeries', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(surgeryData)
            });

            if (response.ok) {
                $('#addSurgeryModal').modal('hide');
                $('#addSurgeryForm')[0].reset();
                this.loadSurgeries();
                this.showAlert('Surgery created successfully', 'success');
            } else {
                const error = await response.json();
                this.showAlert(error.error, 'danger');
            }
        } catch (error) {
            this.showAlert('Error creating surgery', 'danger');
        }
    }

    async loadPrestations(specialtyId) {
        if (!specialtyId) {
            $('#prestation').empty().append('<option value="">Select Procedure</option>');
            return;
        }

        try {
            const response = await fetch(`/api/prestations?specialty=${specialtyId}`);
            const prestations = await response.json();

            const select = $('#prestation');
            select.empty().append('<option value="">Select Procedure</option>');

            prestations.forEach(prestation => {
                select.append(`
                    <option value="${prestation._id}">
                        ${prestation.designation} - ${prestation.priceExclTax} DA
                    </option>
                `);
            });
        } catch (error) {
            this.showAlert('Error loading procedures', 'danger');
        }
    }

    addMedicalStaffRow() {
        const container = $('#medicalStaffContainer');
        const index = container.children().length;
        
        const row = `
            <div class="row medical-staff-row mt-2">
                <div class="col-md-5">
                    <select class="form-select" name="medicalStaff[${index}][staff]">
                        <option value="">Select Staff</option>
                        ${window.medicalStaffOptions}
                    </select>
                </div>
                <div class="col-md-5">
                    <select class="form-select" name="medicalStaff[${index}][function]">
                        <option value="">Select Function</option>
                        ${window.functionOptions}
                    </select>
                </div>
                <div class="col-md-2">
                    <button type="button" class="btn btn-outline-danger remove-staff">Remove</button>
                </div>
            </div>
        `;
        
        container.append(row);
    }

    showAlert(message, type) {
        const alert = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        $('main').prepend(alert);
        
        setTimeout(() => {
            $('.alert').alert('close');
        }, 5000);
    }
}

// Initialize when document is ready
$(document).ready(() => {
    new SurgeriesManager();
});
