@ui
Feature: Organization navigation and logout
  As an authenticated Fresa Gold user
  I want to open Organization and log out
  So that I can verify navigation and end my session

  Scenario: Open Organization and log out
    Given I am signed in to the application
    When I open Organization from Masters
    Then the Organization page should be displayed
    When I log out
    Then I should be returned to the login page
