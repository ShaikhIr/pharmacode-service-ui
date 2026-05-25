# Create User Feature - Test Checklist

## Prerequisites
- [ ] Backend API is running
- [ ] Angular dev server is running (`npm start`)
- [ ] Logged in as an ADMIN user

## UI Tests

### Dialog Display
- [ ] "Create user" button is visible in the Users page header
- [ ] "Create user" button is positioned before the "Refresh" button
- [ ] Clicking "Create user" opens the dialog
- [ ] Dialog has title "Create new user"
- [ ] Dialog has two sections: "Personal information" and "Account credentials"
- [ ] Dialog is modal (background is dimmed)
- [ ] Dialog cannot be closed while saving

### Form Fields
- [ ] First Name field is present and has placeholder "Jane"
- [ ] Last Name field is present and has placeholder "Smith"
- [ ] Username field is present and has placeholder "jane.smith"
- [ ] Username field shows helper text about allowed characters
- [ ] Email field is present and has placeholder "jane.smith@example.com"
- [ ] Password field is present and has placeholder "Enter a secure password"
- [ ] Password field shows helper text about requirements
- [ ] Password field masks the input

### Form Layout
- [ ] First Name and Last Name are side-by-side (half width each)
- [ ] Username, Email, and Password are full width
- [ ] Form has "Create user" submit button
- [ ] Form has "Cancel" button

### Validation - Required Fields
- [ ] Submitting empty form shows validation errors
- [ ] First Name shows error when empty
- [ ] Last Name shows error when empty
- [ ] Username shows error when empty
- [ ] Email shows error when empty
- [ ] Password shows error when empty

### Validation - Field Constraints
- [ ] First Name accepts up to 80 characters
- [ ] First Name rejects more than 80 characters
- [ ] Last Name accepts up to 80 characters
- [ ] Last Name rejects more than 80 characters
- [ ] Username accepts 3-64 characters
- [ ] Username rejects less than 3 characters
- [ ] Username rejects more than 64 characters
- [ ] Username accepts: letters, digits, dot, underscore, dash
- [ ] Username rejects special characters (e.g., @, #, $, %)
- [ ] Email validates format (requires @ and domain)
- [ ] Email accepts up to 120 characters
- [ ] Email rejects invalid formats
- [ ] Password accepts 8-100 characters
- [ ] Password rejects less than 8 characters
- [ ] Password rejects more than 100 characters
- [ ] Password requires at least one uppercase letter
- [ ] Password requires at least one lowercase letter
- [ ] Password requires at least one digit

### Valid Submission
- [ ] Form accepts valid input:
  - First Name: "Jane"
  - Last Name: "Smith"
  - Username: "jane.smith"
  - Email: "jane.smith@example.com"
  - Password: "SecurePass123"
- [ ] Submit button is enabled with valid input
- [ ] Clicking submit shows loading state
- [ ] Dialog closes after successful submission
- [ ] Success notification appears: "User jane.smith created successfully"
- [ ] New user appears at the top of the users table
- [ ] User table total count increases by 1

### Error Handling
- [ ] Duplicate email shows error notification
- [ ] Duplicate username shows error notification
- [ ] Network error shows error notification
- [ ] Dialog remains open on error
- [ ] Form can be resubmitted after error

### Cancel Behavior
- [ ] Clicking "Cancel" closes the dialog
- [ ] Clicking X (close icon) closes the dialog
- [ ] Pressing ESC closes the dialog (when not saving)
- [ ] Closing dialog does not create user
- [ ] Closing dialog clears form data

## API Integration Tests

### Request Format
- [ ] POST request is sent to `/users` endpoint
- [ ] Request includes all required fields
- [ ] Request body matches CreateUserRequest interface
- [ ] Request includes authentication token

### Response Handling
- [ ] HTTP 201 Created is handled correctly
- [ ] HTTP 400 Bad Request shows validation errors
- [ ] HTTP 403 Forbidden shows access denied message
- [ ] HTTP 409 Conflict shows duplicate error
- [ ] HTTP 500 Internal Server Error shows server error message

## Accessibility Tests
- [ ] Tab navigation works through all form fields
- [ ] First Name field receives focus when dialog opens
- [ ] Enter key submits the form
- [ ] ESC key closes the dialog (when not saving)
- [ ] Form labels are properly associated with inputs
- [ ] Error messages are announced to screen readers

## Responsive Design Tests
- [ ] Dialog is properly sized on desktop (600px width)
- [ ] Dialog is responsive on tablet
- [ ] Dialog is responsive on mobile
- [ ] Form fields stack properly on small screens

## Integration with Existing Features
- [ ] Create user does not interfere with "Assign roles" functionality
- [ ] Create user does not interfere with table pagination
- [ ] Create user does not interfere with table sorting
- [ ] Create user does not interfere with table filtering
- [ ] Refresh button still works after creating user

## Performance Tests
- [ ] Dialog opens quickly (<100ms)
- [ ] Form validation is responsive
- [ ] Submit action completes in reasonable time
- [ ] No memory leaks when opening/closing dialog multiple times

## Edge Cases
- [ ] Creating user with minimum valid values works
- [ ] Creating user with maximum valid values works
- [ ] Creating user with special characters in name works
- [ ] Creating user with international characters works
- [ ] Creating multiple users in succession works
- [ ] Creating user while table is loading is handled gracefully

## Security Tests
- [ ] Non-admin users cannot see "Create user" button
- [ ] Non-admin users cannot access create user API
- [ ] Password is not visible in network requests (HTTPS)
- [ ] Password is not stored in browser memory after submission
- [ ] Created user has default USER role (not ADMIN)

## Test Data

### Valid Test Cases
```
Test User 1:
- First Name: John
- Last Name: Doe
- Username: john.doe
- Email: john.doe@example.com
- Password: TestPass123

Test User 2:
- First Name: Alice
- Last Name: Johnson
- Username: alice_johnson
- Email: alice.johnson@example.com
- Password: SecureP@ss456

Test User 3:
- First Name: Bob
- Last Name: Smith-Jones
- Username: bob.smith-jones
- Email: bob.smith.jones@example.com
- Password: MyP@ssw0rd
```

### Invalid Test Cases
```
Invalid Username:
- Username: john@doe (contains @)
- Username: jo (too short)
- Username: john doe (contains space)

Invalid Email:
- Email: notanemail
- Email: @example.com
- Email: user@

Invalid Password:
- Password: short (too short)
- Password: alllowercase123 (no uppercase)
- Password: ALLUPPERCASE123 (no lowercase)
- Password: NoDigitsHere (no digit)
```

## Notes
- Mark each item as complete by changing `[ ]` to `[x]`
- Document any issues found during testing
- Take screenshots of any UI issues
- Record API errors for debugging
