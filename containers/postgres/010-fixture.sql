CREATE SCHEMA regression_fixture;

CREATE TABLE regression_fixture.environment_probe (
    name TEXT PRIMARY KEY,
    enabled BOOLEAN NOT NULL
);

INSERT INTO regression_fixture.environment_probe (name, enabled)
VALUES ('synthetic-test-environment', TRUE);
