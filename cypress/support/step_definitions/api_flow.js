import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { ISBNs } from "./books";

//const { validUser } = require("../step_definitions/users");

/* ------ Given ------ */

//cy.wrap(res.body).as("userResponse") : save the anwsers to reuse in other steps.
Given("that the API base is {string}", (url) => {
  cy.wrap(url).as("BASE");
});

//generates the token
Given("I am an authenticated user", () => {
  cy.get("@BASE").then((BASE) => {
    cy.get("@userName").then((userName) => {
      cy.get("@password").then((password) => {
        cy.request("POST", `${BASE}/Account/v1/GenerateToken`, {
          userName: userName,
          password: password,
        }).then((res) => {
          cy.wrap(res.body.token).as("token"); //guarda o token
        });
      });
    });
  });

  //Authenticar
  //The token is not used because this API doesn’t require it in the header
  //returns just true
  cy.get("@BASE").then((Base) => {
    cy.get("@token").then(() => {
      cy.get("@userName").then((userName) => {
        cy.get("@password").then((password) => {
          cy.request({
            method: "POST",
            url: `${Base}/Account/v1/Authorized`,
            accept: "application/json",
            body: {
              userName: userName,
              password: password,
            },
          }).then((res) => {
            expect(res.status).to.eq(200);
            expect(res.body).to.eq(true);
          });
        });
      });
    });
  });
});

/* ------ When ------ */

//ao criar conta, retorna o userId do usuário
When("I create a new user", () => {
  const userName = "user_" + Date.now();
  const password = "Senha!" + Date.now();
  cy.get("@BASE").then((BASE) => {
    cy.request("POST", `${BASE}/Account/v1/User`, {
      userName: userName,
      password: password,
    }).then((res) => {
      cy.wrap(res).as("userResponse"); // salva a resposta inteira
      cy.wrap(res.body.userID).as("userId"); // salva só o ID
      cy.wrap(userName).as("userName");
      cy.wrap(password).as("password");
    });
  });
});

When("I want to list available books", () => {
  cy.get("@BASE").then((BASE) => {
    cy.request("GET", `${BASE}/BookStore/v1/Books`).then((res) => {
      cy.wrap(res).as("getResponse");
    });
  });
});

When("I loan two books", () => {
  cy.get("@BASE").then((BASE) => {
    cy.get("@token").then((token) => {
      cy.get("@userId").then((userId) => {
        cy.request({
          method: "POST",
          url: `${BASE}/BookStore/v1/Books`,
          headers: { Authorization: `Bearer ${token}` },
          body: {
            userId: userId,
            collectionOfIsbns: [{ isbn: ISBNs[0] }, { isbn: ISBNs[1] }],
          },
        }).then((res) => {
          cy.wrap(res).as("userResponse");
        });
      });
    });
  });
});

When("I request user details", () => {
  cy.get("@BASE").then((BASE) => {
    cy.get("@token").then((token) => {
      cy.get("@userId").then((userId) => {
        cy.request({
          method: "GET",
          url: `${BASE}/Account/v1/User/${userId}`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => {
          cy.wrap(res).as("getResponse");
        });
      });
    });
  });
});

When("I delete the user", () => {
  cy.get("@BASE").then((BASE) => {
    cy.get("@token").then((token) => {
      cy.get("@userId").then((userId) => {
        cy.request({
          method: "DELETE",
          url: `${BASE}/Account/v1/User/${userId}`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => {
          cy.wrap(res).as("deleteResponse");
        });
      });
    });
  });
});

/* ------ Then ------ */

Then("the response should have status 201", () => {
  cy.get("@userResponse").then((res) => {
    cy.log("Resposta completa: " + JSON.stringify(res.body));
    expect(res.status).to.eq(201);
  });
});

Then("the response should have status 200", () => {
  cy.get("@getResponse").then((res) => {
    cy.log("Response: " + JSON.stringify(res.body));
    expect(res.status).to.eq(200);
  });
});

Then("the response should contain a list of books", () => {
  cy.get("@getResponse").then((res) => {
    expect(res.body).to.have.property("books");
    expect(res.body.books).to.be.an("array").that.is.not.empty;
    expect(res.body.books[0]).to.have.property("isbn");
  });
});

Then("I verify that the user has the loaned books", () => {
  cy.get("@BASE").then((BASE) => {
    cy.get("@token").then((token) => {
      cy.get("@userId").then((userId) => {
        cy.request({
          method: "GET",
          url: `${BASE}/Account/v1/User/${userId}`,
          headers: { Authorization: `Bearer ${token}` },
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.books[0]).to.have.property("isbn");
          expect(res.body.books[0]).to.have.property("title");
          expect(res.body.books[1]).to.have.property("title");
        });
      });
    });
  });
});

Then("the response should contain the user's details and loaned books", () => {
  cy.get("@getResponse").then((res) => {
    expect(res.body).to.have.property("userId");
    expect(res.body).to.have.property("userName");
    expect(res.body).to.have.property("books");
    expect(res.body.books).to.be.an("array").that.is.not.empty;

    res.body.books.forEach((book) => {
      expect(book).to.have.property("isbn");
      expect(book).to.have.property("title");
    });
  });
});

Then("the response should have status 204", () => {
  cy.get("@deleteResponse").then((res) => {
    expect(res.status).to.eq(204);
  });
});
