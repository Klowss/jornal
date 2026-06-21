<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'app')->name('home');
Route::view('/login', 'app')->name('login');
Route::view('/login.html', 'app');
Route::view('/index.html', 'app');
