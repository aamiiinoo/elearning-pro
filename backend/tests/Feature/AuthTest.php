<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    // Recrée une base SQLite en mémoire, vide, pour chaque test
    use RefreshDatabase;

    public function test_a_visitor_can_register_as_a_student(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Sara Idrissi',
            'email' => 'sara@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'student',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.user.email', 'sara@example.com')
            ->assertJsonPath('data.user.role', 'student')
            ->assertJsonStructure(['message', 'data' => ['token', 'user' => ['id', 'name', 'email', 'role']]]);

        $this->assertDatabaseHas('users', ['email' => 'sara@example.com', 'role' => 'student']);
    }

    public function test_a_visitor_can_register_as_an_instructor(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Youssef',
            'email' => 'youssef@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'instructor',
        ])->assertCreated()->assertJsonPath('data.user.role', 'instructor');
    }

    public function test_nobody_can_register_as_admin(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Pirate',
            'email' => 'pirate@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ])->assertUnprocessable()->assertJsonValidationErrors('role');

        $this->assertDatabaseMissing('users', ['email' => 'pirate@example.com']);
    }

    public function test_registration_errors_are_in_french(): void
    {
        $this->postJson('/api/register', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'password', 'role'])
            ->assertJsonPath('errors.email.0', 'Le champ adresse e-mail est obligatoire.');
    }

    public function test_email_must_be_unique(): void
    {
        User::factory()->create(['email' => 'pris@example.com']);

        $this->postJson('/api/register', [
            'name' => 'Autre',
            'email' => 'pris@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'student',
        ])->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_a_user_can_login_with_valid_credentials(): void
    {
        $user = User::factory()->create(['email' => 'sara@example.com']);

        $this->postJson('/api/login', ['email' => 'sara@example.com', 'password' => 'password'])
            ->assertOk()
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonStructure(['data' => ['token']]);
    }

    public function test_login_fails_with_a_wrong_password(): void
    {
        User::factory()->create(['email' => 'sara@example.com']);

        $this->postJson('/api/login', ['email' => 'sara@example.com', 'password' => 'mauvais'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_a_deactivated_account_cannot_login(): void
    {
        User::factory()->inactive()->create(['email' => 'off@example.com']);

        $this->postJson('/api/login', ['email' => 'off@example.com', 'password' => 'password'])
            ->assertForbidden()
            ->assertJsonPath('message', 'Votre compte a été désactivé. Contactez un administrateur.');
    }

    public function test_a_deactivated_user_with_a_token_is_blocked(): void
    {
        $user = User::factory()->inactive()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/me')->assertForbidden();
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/me')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Vous devez être connecté pour accéder à cette ressource.');
    }

    public function test_me_returns_the_connected_user(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/me')->assertOk()->assertJsonPath('data.email', $user->email);
    }

    public function test_logout_revokes_the_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_a_user_can_update_his_profile_and_password(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/me', [
            'name' => 'Nouveau nom',
            'email' => 'nouveau@example.com',
            'current_password' => 'password',
            'password' => 'nouveau-mdp-123',
            'password_confirmation' => 'nouveau-mdp-123',
        ])->assertOk()->assertJsonPath('data.name', 'Nouveau nom');

        $this->postJson('/api/login', ['email' => 'nouveau@example.com', 'password' => 'nouveau-mdp-123'])
            ->assertOk();
    }

    public function test_login_is_rate_limited(): void
    {
        User::factory()->create(['email' => 'sara@example.com']);

        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/login', ['email' => 'sara@example.com', 'password' => 'mauvais']);
        }

        $this->postJson('/api/login', ['email' => 'sara@example.com', 'password' => 'mauvais'])
            ->assertStatus(429);
    }
}
