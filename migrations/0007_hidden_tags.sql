-- A hidden tag hides what carries it: the files tagged with it and everything under a folder
-- tagged with it are left out of listings, the tree and search unless the caller asks for
-- hidden ones. Reading a file by its path still works: hiding is not access control.
alter table tags add column hidden boolean not null default false;
