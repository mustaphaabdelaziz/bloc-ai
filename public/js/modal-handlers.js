// Medical Modal Handlers - Enhanced functionality for all Bootstrap modals
// Includes validation, loading states, error handling, and accessibility features

class MedicalModalHandler {
  constructor() {
    this.init();
  }

  init() {
    this.setupFormValidation();
    this.setupLoadingStates();
    this.setupErrorHandling();
    this.setupKeyboardNavigation();
  }

  // Form validation using Bootstrap's validation styles
  setupFormValidation() {
    const forms = document.querySelectorAll('.modal form[novalidate]');
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        if (!form.checkValidity()) {
          e.preventDefault();
          e.stopPropagation();
          this.showValidationErrors(form);
        } else {
          this.handleFormSubmission(form, e);
        }
        form.classList.add('was-validated');
      });
    });
  }

  // Handle form submission with loading states
  handleFormSubmission(form, event) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const spinner = submitBtn.querySelector('.spinner-border');
    const icon = submitBtn.querySelector('i');

    // Show loading state
    submitBtn.disabled = true;
    if (spinner) spinner.classList.remove('d-none');
    if (icon) icon.style.display = 'none';

    // Hide any previous errors
    this.hideFormErrors(form);

    // Let the form submit normally, but prepare for potential errors
    // The backend will handle validation and redirect/error responses
  }

  // Show validation errors
  showValidationErrors(form) {
    const invalidFields = form.querySelectorAll(':invalid');
    const errorContainer = form.querySelector('.alert-danger');
    const errorList = form.querySelector('#error-list, #new-patient-error-list, #edit-patient-error-list, #new-staff-error-list, #edit-staff-error-list');

    if (errorContainer && errorList) {
      errorList.innerHTML = '';
      invalidFields.forEach(field => {
        const label = form.querySelector(`label[for="${field.id}"]`);
        const fieldName = label ? label.textContent : field.name;
        const li = document.createElement('li');
        li.textContent = `${fieldName}: ${this.getValidationMessage(field)}`;
        errorList.appendChild(li);
      });
      errorContainer.classList.remove('d-none');
    }
  }

  // Get validation message for field
  getValidationMessage(field) {
    if (field.validity.valueMissing) return 'This field is required';
    if (field.validity.typeMismatch) return 'Please enter a valid value';
    if (field.validity.tooShort) return `Minimum length is ${field.minLength} characters`;
    if (field.validity.rangeUnderflow) return `Minimum value is ${field.min}`;
    return 'Invalid value';
  }

  // Hide form errors
  hideFormErrors(form) {
    const errorContainer = form.querySelector('.alert-danger');
    if (errorContainer) {
      errorContainer.classList.add('d-none');
    }
  }

  // Setup loading states for all modal buttons
  setupLoadingStates() {
    // Reset loading states when modals are closed
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('hidden.bs.modal', () => {
        this.resetModalState(modal);
      });
    });
  }

  // Reset modal to initial state
  resetModalState(modal) {
    // Reset forms
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => {
      form.classList.remove('was-validated');
      form.reset();
      this.hideFormErrors(form);
    });

    // Reset buttons
    const submitBtns = modal.querySelectorAll('button[type="submit"]');
    submitBtns.forEach(btn => {
      btn.disabled = false;
      const spinner = btn.querySelector('.spinner-border');
      const icon = btn.querySelector('i');
      if (spinner) spinner.classList.add('d-none');
      if (icon) icon.style.display = '';
    });
  }

  // Setup error handling for AJAX responses
  setupErrorHandling() {
    // Listen for form submission errors (if using AJAX in the future)
    document.addEventListener('modalError', (e) => {
      this.handleModalError(e.detail.modalId, e.detail.errors);
    });
  }

  // Handle modal errors
  handleModalError(modalId, errors) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    const form = modal.querySelector('form');
    const errorContainer = form.querySelector('.alert-danger');
    const errorList = form.querySelector('#error-list, #new-patient-error-list, #edit-patient-error-list, #new-staff-error-list, #edit-staff-error-list');

    if (errorContainer && errorList) {
      errorList.innerHTML = '';
      errors.forEach(error => {
        const li = document.createElement('li');
        li.textContent = error;
        errorList.appendChild(li);
      });
      errorContainer.classList.remove('d-none');

      // Scroll to error
      errorContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Reset loading state
    this.resetModalState(modal);
  }

  // Setup keyboard navigation
  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      // Close modal with Escape key
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
          const bsModal = bootstrap.Modal.getInstance(openModal);
          if (bsModal) bsModal.hide();
        }
      }

      // Handle Tab navigation within modals
      if (e.key === 'Tab') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
          this.handleTabNavigation(openModal, e);
        }
      }
    });
  }

  // Handle Tab navigation within modals
  handleTabNavigation(modal, event) {
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }
}

// Enhanced modal population for edit modals
class ModalDataPopulator {
  static populatePatientEditModal(button) {
    const modal = document.getElementById('editPatientModal');
    if (!modal) return;

    // Populate form fields
    const fields = ['id', 'mrn', 'nationalid', 'firstname', 'lastname', 'dob', 'gender', 'bloodtype', 'phone', 'email', 'emergencyname', 'emergencyrel', 'emergencyphone'];
    fields.forEach(field => {
      const element = modal.querySelector(`#edit-${field}`);
      if (element && button.dataset[field]) {
        element.value = button.dataset[field];
      }
    });

    // Reset validation state
    const form = modal.querySelector('form');
    if (form) {
      form.classList.remove('was-validated');
      form.querySelector('.alert-danger').classList.add('d-none');
    }
  }

  static populateStaffEditModal(button) {
    const modal = document.getElementById('editStaffModal');
    if (!modal) return;

    // Populate form fields
    const fields = ['id', 'employeeid', 'nationalid', 'firstname', 'lastname', 'dob', 'gender', 'phone', 'email', 'role', 'specialty', 'license', 'licenseexpiry', 'employmenttype', 'shift', 'hourlyrate'];
    fields.forEach(field => {
      const element = modal.querySelector(`#edit-${field}`);
      if (element && button.dataset[field]) {
        element.value = button.dataset[field];
      }
    });

    // Reset validation state
    const form = modal.querySelector('form');
    if (form) {
      form.classList.remove('was-validated');
      form.querySelector('.alert-danger').classList.add('d-none');
    }
  }

  static populateDeleteModal(button, type) {
    const modal = document.getElementById(`delete${type}Modal`);
    if (!modal) return;

    const idElement = modal.querySelector('#delete-id');
    const nameElement = modal.querySelector('#delete-name');

    if (idElement && button.dataset.id) {
      idElement.value = button.dataset.id;
    }
    if (nameElement && button.dataset.name) {
      nameElement.textContent = button.dataset.name;
    }
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new MedicalModalHandler();

  // Setup existing modal event listeners
  const editPatientModal = document.getElementById('editPatientModal');
  if (editPatientModal) {
    editPatientModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      ModalDataPopulator.populatePatientEditModal(button);
    });
  }

  const deletePatientModal = document.getElementById('deletePatientModal');
  if (deletePatientModal) {
    deletePatientModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      ModalDataPopulator.populateDeleteModal(button, 'Patient');
    });
  }

  const editStaffModal = document.getElementById('editStaffModal');
  if (editStaffModal) {
    editStaffModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      ModalDataPopulator.populateStaffEditModal(button);
    });
  }

  const deleteStaffModal = document.getElementById('deleteStaffModal');
  if (deleteStaffModal) {
    deleteStaffModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      ModalDataPopulator.populateDeleteModal(button, 'Staff');
    });
  }
});

// Utility functions for backend integration
const ModalUtils = {
  // Show success message
  showSuccess: (message) => {
    // Implementation for showing success messages
    console.log('Success:', message);
  },

  // Show error message
  showError: (message) => {
    // Implementation for showing error messages
    console.error('Error:', message);
  },

  // Handle form submission response
  handleResponse: (response, modalId) => {
    if (response.success) {
      // Close modal and refresh page or update UI
      const modal = document.getElementById(modalId);
      if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        if (bsModal) bsModal.hide();
      }
      // Optionally refresh the page or update the table
      window.location.reload();
    } else {
      // Show validation errors
      document.dispatchEvent(new CustomEvent('modalError', {
        detail: { modalId, errors: response.errors }
      }));
    }
  }
};