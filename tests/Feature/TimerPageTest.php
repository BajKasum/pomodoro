<?php

test('the home page shows the timer', function () {
    $this->get('/')
        ->assertOk()
        ->assertSee('Pomodoro')
        ->assertSee('Start');
});
