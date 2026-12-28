-- Creates the first admin account (username: mahadevan). Run it once, after schema.sql.
-- Only a scrambled form of the password is stored. Change it later with: flask --app app add-admin mahadevan
USE maha_talent;
INSERT IGNORE INTO admins (username, password_hash) VALUES ('mahadevan', 'scrypt:32768:8:1$J2wJDcUteYyuJaLh$985b200fb1d8fcb88b9afbc2e737ec21ec0202b7e69267e72ec65a2fbd524f62c9380869eea6f000dd60ba5a1134cac1ca5351f7d43d548b38a8ad9a2c0c3019');
