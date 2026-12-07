Feature: The user validates that the Number of Planets listed in the Planets endpoint is 60

    Given the user is on the Planets endpoint
    When the user gets the list of planets from the API
    And the user extracts the count number of planets from the API response 
    And the user counts the number of planets listed
    Then the user should see that there are 60 planets listed