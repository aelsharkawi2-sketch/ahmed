/**
 * @fileoverview User card component for displaying user information
 * @module components/UserCard
 */

/**
 * User card component props
 * @typedef {Object} UserCardProps
 * @property {Object} user - User object to display
 * @property {string} user.id - User's unique identifier
 * @property {string} user.email - User's email address
 * @property {string} user.username - User's username
 * @property {string} user.firstName - User's first name
 * @property {string} user.lastName - User's last name
 * @property {boolean} user.isActive - Whether user is active
 * @property {string[]} user.roles - User's roles
 * @property {boolean} [showActions=true] - Whether to show action buttons
 * @property {Function} [onEdit] - Callback function when edit button is clicked
 * @property {Function} [onDelete] - Callback function when delete button is clicked
 * @property {Function} [onView] - Callback function when view button is clicked
 * @property {string} [className] - Additional CSS classes
 * @property {Object} [style] - Inline styles
 */

/**
 * UserCard component for displaying user information in a card format
 * @class UserCard
 * 
 * @description
 * A reusable component that displays user information in a clean, card-based layout.
 * Supports various interaction modes and customization options.
 * 
 * Features:
 * - Responsive design
 * - Action buttons (edit, delete, view)
 * - Status indicators
 * - Role badges
 * - Customizable styling
 * - Accessibility support
 * 
 * @example
 * // Basic usage
 * const user = {
 *   id: 'user-123',
 *   email: 'john@example.com',
 *   username: 'johndoe',
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   isActive: true,
 *   roles: ['user', 'admin']
 * };
 * 
 * <UserCard user={user} />
 * 
 * @example
 * // With action handlers
 * <UserCard
 *   user={user}
 *   onEdit={(user) => console.log('Edit user:', user.id)}
 *   onDelete={(user) => console.log('Delete user:', user.id)}
 *   onView={(user) => console.log('View user:', user.id)}
 * />
 * 
 * @example
 * // Without action buttons
 * <UserCard
 *   user={user}
 *   showActions={false}
 * />
 * 
 * @example
 * // With custom styling
 * <UserCard
 *   user={user}
 *   className="custom-card"
 *   style={{ maxWidth: '300px' }}
 * />
 */
export class UserCard {
  /**
   * Creates a new UserCard instance
   * @param {UserCardProps} props - Component properties
   */
  constructor(props) {
    this.props = {
      showActions: true,
      className: '',
      style: {},
      ...props
    };
    
    this.validateProps();
  }

  /**
   * Validates component props
   * @private
   * @throws {Error} If required props are missing or invalid
   */
  validateProps() {
    if (!this.props.user) {
      throw new Error('UserCard: user prop is required');
    }

    const { user } = this.props;
    const requiredFields = ['id', 'email', 'username', 'firstName', 'lastName'];
    
    for (const field of requiredFields) {
      if (!user[field]) {
        throw new Error(`UserCard: user.${field} is required`);
      }
    }

    if (typeof user.isActive !== 'boolean') {
      throw new Error('UserCard: user.isActive must be a boolean');
    }

    if (!Array.isArray(user.roles)) {
      throw new Error('UserCard: user.roles must be an array');
    }
  }

  /**
   * Renders the user card HTML
   * @returns {string} HTML string for the user card
   * @example
   * const userCard = new UserCard({ user });
   * document.getElementById('container').innerHTML = userCard.render();
   */
  render() {
    const { user, showActions, className, style } = this.props;
    
    const styleString = Object.entries(style)
      .map(([key, value]) => `${this.camelToKebab(key)}: ${value}`)
      .join('; ');

    return `
      <div class="user-card ${className}" style="${styleString}" data-user-id="${user.id}">
        <div class="user-card__header">
          <div class="user-card__avatar">
            ${this.renderAvatar(user)}
          </div>
          <div class="user-card__info">
            <h3 class="user-card__name">${this.escapeHtml(user.firstName)} ${this.escapeHtml(user.lastName)}</h3>
            <p class="user-card__username">@${this.escapeHtml(user.username)}</p>
            <p class="user-card__email">${this.escapeHtml(user.email)}</p>
          </div>
          <div class="user-card__status">
            ${this.renderStatusBadge(user.isActive)}
          </div>
        </div>
        
        <div class="user-card__body">
          <div class="user-card__roles">
            ${this.renderRoles(user.roles)}
          </div>
        </div>
        
        ${showActions ? this.renderActions(user) : ''}
      </div>
    `;
  }

  /**
   * Renders user avatar
   * @private
   * @param {Object} user - User object
   * @returns {string} Avatar HTML
   */
  renderAvatar(user) {
    const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
    return `
      <div class="user-avatar" title="${this.escapeHtml(user.firstName)} ${this.escapeHtml(user.lastName)}">
        ${initials}
      </div>
    `;
  }

  /**
   * Renders status badge
   * @private
   * @param {boolean} isActive - User active status
   * @returns {string} Status badge HTML
   */
  renderStatusBadge(isActive) {
    const statusClass = isActive ? 'active' : 'inactive';
    const statusText = isActive ? 'Active' : 'Inactive';
    
    return `
      <span class="status-badge status-badge--${statusClass}" title="User is ${statusText.toLowerCase()}">
        <span class="status-badge__indicator"></span>
        ${statusText}
      </span>
    `;
  }

  /**
   * Renders user roles as badges
   * @private
   * @param {string[]} roles - Array of user roles
   * @returns {string} Roles HTML
   */
  renderRoles(roles) {
    if (!roles.length) {
      return '<span class="user-card__no-roles">No roles assigned</span>';
    }

    return roles
      .map(role => `<span class="role-badge" title="Role: ${this.escapeHtml(role)}">${this.escapeHtml(role)}</span>`)
      .join('');
  }

  /**
   * Renders action buttons
   * @private
   * @param {Object} user - User object
   * @returns {string} Actions HTML
   */
  renderActions(user) {
    return `
      <div class="user-card__actions">
        <button class="btn btn--secondary btn--sm" onclick="userCard.handleView('${user.id}')" title="View user details">
          <svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
          View
        </button>
        <button class="btn btn--primary btn--sm" onclick="userCard.handleEdit('${user.id}')" title="Edit user">
          <svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="m18.5 2.5-3 3L22 12l-5.5 5.5-3-3z"></path>
          </svg>
          Edit
        </button>
        <button class="btn btn--danger btn--sm" onclick="userCard.handleDelete('${user.id}')" title="Delete user">
          <svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="3,6 5,6 21,6"></polyline>
            <path d="m19,6v14a2,2 0 0,1-2,2H7a2,2 0 0,1-2-2V6m3,0V4a2,2 0 0,1,2-2h4a2,2 0 0,1,2,2v2"></path>
          </svg>
          Delete
        </button>
      </div>
    `;
  }

  /**
   * Handles view action
   * @param {string} userId - User ID
   * @returns {void}
   * @example
   * // This method is called automatically when view button is clicked
   * // You can also call it programmatically
   * userCard.handleView('user-123');
   */
  handleView(userId) {
    if (this.props.onView && typeof this.props.onView === 'function') {
      this.props.onView(this.props.user);
    } else {
      console.log(`View user: ${userId}`);
    }
  }

  /**
   * Handles edit action
   * @param {string} userId - User ID
   * @returns {void}
   * @example
   * // This method is called automatically when edit button is clicked
   * userCard.handleEdit('user-123');
   */
  handleEdit(userId) {
    if (this.props.onEdit && typeof this.props.onEdit === 'function') {
      this.props.onEdit(this.props.user);
    } else {
      console.log(`Edit user: ${userId}`);
    }
  }

  /**
   * Handles delete action
   * @param {string} userId - User ID
   * @returns {void}
   * @example
   * // This method is called automatically when delete button is clicked
   * userCard.handleDelete('user-123');
   */
  handleDelete(userId) {
    if (this.props.onDelete && typeof this.props.onDelete === 'function') {
      const confirmed = confirm(`Are you sure you want to delete user ${this.props.user.username}?`);
      if (confirmed) {
        this.props.onDelete(this.props.user);
      }
    } else {
      console.log(`Delete user: ${userId}`);
    }
  }

  /**
   * Updates the component with new props
   * @param {Partial<UserCardProps>} newProps - New properties to merge
   * @returns {void}
   * @example
   * userCard.update({ 
   *   user: { ...user, isActive: false },
   *   showActions: false 
   * });
   */
  update(newProps) {
    this.props = { ...this.props, ...newProps };
    this.validateProps();
    
    // Re-render if the component is already in the DOM
    const element = document.querySelector(`[data-user-id="${this.props.user.id}"]`);
    if (element) {
      element.outerHTML = this.render();
    }
  }

  /**
   * Destroys the component and removes event listeners
   * @returns {void}
   * @example
   * userCard.destroy();
   */
  destroy() {
    const element = document.querySelector(`[data-user-id="${this.props.user.id}"]`);
    if (element) {
      element.remove();
    }
    
    // Clear references
    this.props = null;
  }

  /**
   * Escapes HTML to prevent XSS attacks
   * @private
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Converts camelCase to kebab-case
   * @private
   * @param {string} str - camelCase string
   * @returns {string} kebab-case string
   */
  camelToKebab(str) {
    return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
  }

  /**
   * Gets the default CSS styles for the component
   * @static
   * @returns {string} CSS styles
   * @example
   * // Add styles to your page
   * const styleElement = document.createElement('style');
   * styleElement.textContent = UserCard.getStyles();
   * document.head.appendChild(styleElement);
   */
  static getStyles() {
    return `
      .user-card {
        background: white;
        border: 1px solid #e1e5e9;
        border-radius: 8px;
        padding: 16px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        transition: box-shadow 0.2s ease;
        max-width: 400px;
      }

      .user-card:hover {
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
      }

      .user-card__header {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 16px;
      }

      .user-avatar {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
        font-size: 16px;
        flex-shrink: 0;
      }

      .user-card__info {
        flex: 1;
        min-width: 0;
      }

      .user-card__name {
        margin: 0 0 4px 0;
        font-size: 18px;
        font-weight: 600;
        color: #1a202c;
        line-height: 1.2;
      }

      .user-card__username {
        margin: 0 0 4px 0;
        font-size: 14px;
        color: #718096;
        font-weight: 500;
      }

      .user-card__email {
        margin: 0;
        font-size: 14px;
        color: #4a5568;
        word-break: break-word;
      }

      .user-card__status {
        flex-shrink: 0;
      }

      .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .status-badge--active {
        background: #c6f6d5;
        color: #22543d;
      }

      .status-badge--inactive {
        background: #fed7d7;
        color: #742a2a;
      }

      .status-badge__indicator {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }

      .user-card__body {
        margin-bottom: 16px;
      }

      .user-card__roles {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .role-badge {
        display: inline-block;
        padding: 2px 8px;
        background: #edf2f7;
        color: #4a5568;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        text-transform: capitalize;
      }

      .user-card__no-roles {
        font-size: 14px;
        color: #a0aec0;
        font-style: italic;
      }

      .user-card__actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        border-top: 1px solid #e2e8f0;
        padding-top: 16px;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border: 1px solid transparent;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        text-decoration: none;
        cursor: pointer;
        transition: all 0.2s ease;
        background: none;
      }

      .btn--sm {
        padding: 6px 10px;
        font-size: 13px;
      }

      .btn--primary {
        background: #4299e1;
        color: white;
        border-color: #4299e1;
      }

      .btn--primary:hover {
        background: #3182ce;
        border-color: #3182ce;
      }

      .btn--secondary {
        background: #edf2f7;
        color: #4a5568;
        border-color: #e2e8f0;
      }

      .btn--secondary:hover {
        background: #e2e8f0;
        border-color: #cbd5e0;
      }

      .btn--danger {
        background: #fc8181;
        color: white;
        border-color: #fc8181;
      }

      .btn--danger:hover {
        background: #f56565;
        border-color: #f56565;
      }

      .btn__icon {
        width: 16px;
        height: 16px;
        stroke-width: 2;
      }

      .btn--sm .btn__icon {
        width: 14px;
        height: 14px;
      }
    `;
  }
}