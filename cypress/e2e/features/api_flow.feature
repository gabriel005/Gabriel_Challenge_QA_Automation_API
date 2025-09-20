Feature: Flow API DemoQA
  As a DemoQA API user
  Want like to interact with user endpoints
  To manage user information
  
  Background:
    Given that the API base is "https://demoqa.com"

  @createUser
  Scenario: Criar um usuário
    When I create a new user
    Then the response should have status 201

  @listAvailableBooks
  Scenario: List Available Books
    When I want to list available books
    Then the response should have status 200
    And the response should contain a list of books

  @loanTwoBooks
  Scenario: Loan two books to the user
    Given I create a new user
    And I am an authenticated user
    When I loan two books
    Then the response should have status 201
    And I verify that the user has the loaned books

  @listUserDetails
  Scenario: List user details with selected books
    Given I create a new user
    And I am an authenticated user
    When I loan two books
    And I request user details
    Then the response should have status 200
    And the response should contain the user's details and loaned books

  @deleteUser
  Scenario: Delete the user
    Given I create a new user
    And I am an authenticated user
    When I delete the user
    Then the response should have status 204