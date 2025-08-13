# EPharama

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.8.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Project Flow: E-Pharmacy Management System

This project is a comprehensive e-pharmacy management system built with Angular. It includes modules and features for both users and administrators, supporting medicine management, user authentication, order processing, and more.

### Main Modules & Features

- **User Module**
  - User registration and login
  - Browse medicines and products
  - Add medicines to cart and place orders
  - View order history and track orders
  - Manage profile, wishlist, addresses, and password
  - Receive notifications and alerts

- **Admin Module**
  - Admin login and dashboard
  - Add, edit, delete, and bulk upload medicines
  - Manage inventory, stock alerts, and expiry notifications
  - View and process orders
  - Generate reports and analytics
  - Manage customers and settings

### Typical User Flow
1. User registers or logs in
2. User browses/searches medicines
3. User adds items to cart and places an order
4. User can view, track, or cancel orders
5. User manages profile, addresses, and wishlist
6. User receives toast messages for all actions (add, edit, delete, error, etc.)

### Typical Admin Flow
1. Admin logs in to dashboard
2. Admin adds/edits/deletes medicines (CRUD)
3. Admin bulk uploads medicines via CSV
4. Admin monitors stock and expiry alerts
5. Admin views and processes orders
6. Admin generates reports and manages customers
7. Admin receives toast messages for all actions

### Toast Message Integration
- All CRUD operations (add, edit, delete, error, load, auth) trigger toast messages for user feedback.
- Toasts are shown for both user and admin actions throughout the application.

---

### Demo Credentials

**Admin Login**
- Username: admin@gmail.com`
- Password: Sharmi138@

**User Login**
- Username: sharmilasndrm@gmail.com
- Password: sharmila123


