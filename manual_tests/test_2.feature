Feature: The user validates that the Person with ID 1 is Luke Skywalker

    Given the user is on the People endpoint
    And the user adds the ID 1 to the People endpoint
    When the user gets the people details from the API response
    Then the user should see that the name of the person with ID 1 is Luke Skywalker