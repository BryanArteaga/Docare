<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_public_catalog_exposes_diseases_and_advice(): void
    {
        $diseases = $this->getJson('/api/diseases')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->json('data');

        $this->assertNotEmpty($diseases);
        $this->assertArrayHasKey('fields', $diseases[0]);
        $this->assertArrayHasKey('exercises', $diseases[0]);
        $this->assertArrayHasKey('advice', $diseases[0]);

        $this->getJson('/api/diseases/slug/colesterol')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.slug', 'colesterol');

        $this->getJson('/api/consejos/colesterol')
            ->assertOk()
            ->assertJsonStructure(['enfermedad', 'consejos']);
    }

    public function test_register_login_profile_and_logout_flow(): void
    {
        $register = $this->postJson('/api/register', [
            'nombre' => 'Ana',
            'apellido' => 'Pérez',
            'email' => 'ana@example.com',
            'password' => 'secret123',
            'fecha_nacimiento' => '1995-05-10',
            'peso' => 65.5,
            'altura' => 1.68,
            'sexo' => 'Mujer',
        ]);

        $register->assertCreated()
            ->assertJsonPath('user.email', 'ana@example.com')
            ->assertJsonMissingPath('user.password')
            ->assertJsonStructure(['message', 'user', 'token']);

        $token = $register->json('token');

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('email', 'ana@example.com');

        $this->withToken($token)
            ->putJson('/api/user', [
                'enfermedades_seleccionadas' => ['colesterol', 'hipertension'],
            ])
            ->assertOk()
            ->assertJsonPath('user.enfermedades_seleccionadas', ['colesterol', 'hipertension']);

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertUnauthorized();

        $this->postJson('/api/login', [
            'email' => 'ana@example.com',
            'password' => 'incorrecta',
        ])->assertUnauthorized();

        $login = $this->postJson('/api/login', [
            'email' => 'ana@example.com',
            'password' => 'secret123',
        ]);

        $login->assertOk()->assertJsonStructure(['message', 'user', 'token']);
    }

    public function test_authenticated_user_can_store_and_list_health_records(): void
    {
        $token = $this->postJson('/api/register', [
            'nombre' => 'Luis',
            'apellido' => 'Gómez',
            'email' => 'luis@example.com',
            'password' => 'secret123',
        ])->assertCreated()->json('token');

        $this->withToken($token)
            ->postJson('/api/registros', [
                'enfermedad' => 'colesterol',
                'valores' => ['colesterol_total' => 180],
                'fecha' => '2026-01-25T10:30:00.000Z',
            ])
            ->assertCreated();

        $this->withToken($token)
            ->getJson('/api/registros')
            ->assertOk()
            ->assertJsonPath('registros.0.enfermedad', 'colesterol')
            ->assertJsonPath('registros.0.valores.colesterol_total', 180);

        $this->app['auth']->forgetGuards();

        $this->withoutToken()->getJson('/api/registros')->assertUnauthorized();
    }

    public function test_invalid_registration_data_is_rejected(): void
    {
        $this->postJson('/api/register', [
            'nombre' => '',
            'email' => 'correo-invalido',
            'password' => '123',
        ])->assertUnprocessable()->assertJsonStructure(['errors']);
    }
}
