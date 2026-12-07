Feature: The user lists all of the Star Wars Planet and validates that 'Dorin' is one with a diameter of 13400 and a resident of 1

    Given the user is on the Planets endpoint
    When the user gets the list of planets from the API until the planet with the name 'Dorin' is found
    And the user extracts the list of planet names and their diameters from the API response that has the planet name 'Dorin'
    Then the user should see that 'Dorin' is one of the planets with a diameter of 13400
    And there should be only 1 resident of 'Dorin' listed in the API response