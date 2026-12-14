@ui
Feature: Login
  As an authorized Fresa Gold user
  I want to sign in securely
  So that I can access the application

  @smoke
  Scenario: Sign in with valid credentials
    Given I am on the Fresa Gold login page
    When I sign in using the valid login data
    Then I should see the authenticated application

  @negative
  Scenario Outline: Reject invalid login data
    Given I am on the Fresa Gold login page
    When I attempt to sign in using "<case>"
    Then the login should be rejected with an error

    Examples:
      | case                              |
      | invalid-username-valid-password   |
      | valid-username-invalid-password   |
      | invalid-username-invalid-password |
      | empty-credentials                 |
